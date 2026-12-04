import { lenientStyleWriteScope } from './sheet-styles.ts';
import type { CommandOptions, Command } from './command-types.ts';
import { UndoManager } from './undo-manager.ts';

export interface CommandContext {
  options?: { allowUndo?: boolean };
  undoManager?(): UndoManager;
}
export class CommandManager {
  private commands = new Map<string, Command>();
  readonly shortcuts = new Map<string, string>();
  private history: UndoManager;
  constructor(private context: CommandContext = {}) {
    this.history = context.undoManager?.() ?? new UndoManager();
    this.history.operationGate = () => this.context.options?.allowUndo !== false;
  }
  register(
    name: string,
    command: Command,
    key?: number,
    ctrl = false,
    shift = false,
    alt = false,
    meta = false,
  ): void {
    this.commands.set(name, command);
    Object.defineProperty(this, name, { configurable: true, enumerable: true, value: command });
    if (key !== undefined) this.setShortcutKey(name, key, ctrl, shift, alt, meta);
  }
  execute(options: CommandOptions): boolean {
    const command = this.commands.get(options.cmd);
    // The public boolean signature does not express the legacy missing-command result.
    if (!command) return undefined as unknown as boolean; // trial: unknown commands return null (probed via `collapseRowOutline`, `DefineColumn`, ...)
    // The trial passes the built-in command's raw return through: some
    // commands return `undefined` (JSON `null`), one returns an options
    // object; only an explicit `false` marks failure (TASK 44 probes).
    // TASK 134 (`A.setStyle_plain`): the public API rejects non-`Style` values like the
    // trial, but OUR command implementations (interaction's format chords, clipboard
    // layers) legitimately merge plain style records — dispatching inside this scope
    // keeps those internal writes working.
    const result = lenientStyleWriteScope(() => command.execute(this.context, options, false));
    if (result === false) return false;
    // TASK 112: a command may report `options._noChange` to keep the undo stack free.
    // TASK 139 (battery `g1.editCell_sameValue`, official cmds=['editCell'] + stack 1) moved the
    // "identical commit records nothing" case out of `editCell`: it is the trial EDITOR's own
    // pre-check (`interaction.endEdit`), so no core command reports `_noChange` any more — the hook
    // stays for custom commands.
    // TASK 139 (battery `g4.allowUndo_off`): the trial records undoable commands even with
    // `options.allowUndo = false` — the option blocks the OPERATIONS (see UndoManager.operationGate).
    if (command.canUndo && options._noChange !== true)
      this.history.add({
        // Shallow copy only: options may legitimately carry live objects
        // (sheet instances, Range arrays), which a deep clone would recurse into.
        // TASK 139 (battery `dsn.insertRows` official cmds=['gc.spread.contextMenu.insertRows']):
        // the trial's getUndoStack labels the entry with the command name the ACTION was recorded
        // under; `_historyCmd` lets a delegating command (e.g. the Designer's `__designerUndoable`
        // bridge) store the trial's name instead of its own.
        options: { ...options, cmd: typeof options._historyCmd === 'string' ? options._historyCmd : options.cmd },
        undo: () => lenientStyleWriteScope(() => command.execute(this.context, options, true)),
        redo: () => lenientStyleWriteScope(() => command.execute(this.context, options, false)),
      });
    // Public signature is boolean, but the legacy runtime forwards the raw command result.
    return result as boolean;
  }
  setShortcutKey(
    name: string | undefined,
    key?: number,
    ctrl = false,
    shift = false,
    alt = false,
    meta = false,
  ): void {
    if (key === undefined) {
      for (const [key, value] of this.shortcuts) if (value === name) this.shortcuts.delete(key);
      return;
    }
    const chord = [key, +ctrl, +shift, +alt, +meta].join(':');
    if (name) this.shortcuts.set(chord, name);
    else this.shortcuts.delete(chord);
  }
}
