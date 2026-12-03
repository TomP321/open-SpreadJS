import { lenientStyleWriteScope } from './sheet-styles.ts';

export interface CommandOptions {
  cmd: string;
  [key: string]: unknown;
}
export interface Command {
  canUndo?: boolean;
  // The trial's built-ins pass raw values through (some return objects, e.g.
  // `{ ignoreCancelDefault: true }`); TASK 44 widened the return type.
  execute(context: unknown, options: CommandOptions, isUndo: boolean): unknown;
}
interface HistoryEntry {
  options: CommandOptions;
  // TASK 139 (battery `dsn.*` official stepRets): the trial passes the recorded command's own
  // undo/redo result through — core built-ins return `true`, trial-registered designer commands
  // return `undefined` (see `UndoManager.run`).
  undo(): unknown;
  redo(): unknown;
}
export class UndoManager {
  private undos: HistoryEntry[] = [];
  private redos: HistoryEntry[] = [];
  private limit = 2147483647;
  recording = true;
  /**
   * TASK 139 (battery `g4.allowUndo_off`, official stackLens 1/1/1/1): with
   * `options.allowUndo = false` the trial keeps RECORDING undo entries (getUndoStack grows)
   * but its `undo()/redo()` become no-ops (still returning true, see `undo()` below).
   * The CommandManager installs this gate from the workbook options.
   */
  operationGate?: () => boolean;
  canRedo(): boolean {
    return this.redos.length > 0;
  }
  canUndo(): boolean {
    return this.undos.length > 0;
  }
  clear(): void {
    this.undos = [];
    this.redos = [];
  }
  getRedoStack(): CommandOptions[] {
    return this.redos.map((e) => e.options);
  }
  getUndoStack(): CommandOptions[] {
    return this.undos.map((e) => e.options);
  }
  maxSize(): number;
  maxSize(value: number): this;
  maxSize(value?: number): number | this {
    if (value === undefined) return this.limit;
    this.limit = Math.max(0, Math.floor(value));
    this.undos.splice(0, Math.max(0, this.undos.length - this.limit));
    return this;
  }
  add(entry: HistoryEntry): void {
    if (!this.recording || !this.limit) return;
    this.undos.push(entry);
    this.redos = [];
    if (this.undos.length > this.limit) this.undos.shift();
  }
  // The trial types these as `boolean`; at runtime it reports `true` when nothing was popped
  // (empty stack or `allowUndo=false` gate) and otherwise the recorded command's own result —
  // `true` for the core built-ins, `undefined` for commands the Designer registers itself
  // (TASK 139 batteries `g2.addRows_api`, `g4.undo_on_empty`, `g4.allowUndo_off`, `dsn.*`).
  undo(): boolean {
    return this.run(this.undos, this.redos, 'undo') as unknown as boolean;
  }
  redo(): boolean {
    return this.run(this.redos, this.undos, 'redo') as unknown as boolean;
  }
  private run(from: HistoryEntry[], to: HistoryEntry[], operation: 'undo' | 'redo'): unknown {
    if (this.operationGate && !this.operationGate()) return true; // TASK 139 `g4.allowUndo_off` (official u1/u2 ret=true)
    const entry = from.at(-1);
    if (!entry) return true; // TASK 139 `g4.undo_on_empty` (official ret=true on an empty stack)
    this.recording = false;
    try {
      const result = entry[operation]();
      if (result === false) return false;
      from.pop();
      to.push(entry);
      return result;
    } finally {
      this.recording = true;
    }
  }
}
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
    if (command.canUndo && (options as { _noChange?: boolean })._noChange !== true)
      this.history.add({
        // Shallow copy only: options may legitimately carry live objects
        // (sheet instances, Range arrays), which a deep clone would recurse into.
        // TASK 139 (battery `dsn.insertRows` official cmds=['gc.spread.contextMenu.insertRows']):
        // the trial's getUndoStack labels the entry with the command name the ACTION was recorded
        // under; `_historyCmd` lets a delegating command (e.g. the Designer's `__designerUndoable`
        // bridge) store the trial's name instead of its own.
        options: { ...options, cmd: typeof (options as { _historyCmd?: unknown })._historyCmd === 'string' ? (options as unknown as { _historyCmd: string })._historyCmd : options.cmd },
        undo: () => lenientStyleWriteScope(() => command.execute(this.context, options, true)),
        redo: () => lenientStyleWriteScope(() => command.execute(this.context, options, false)),
      });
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
