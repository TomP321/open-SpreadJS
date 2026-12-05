import type { InteractionState } from './interaction-state.ts';
import type { CommandManager } from './commands.ts';
import { isMacPlatform } from './interaction-platform.ts';
import { commandConstants } from './command-constants.ts';
export function registerMutationKeys(
  this: InteractionState,
  cm: CommandManager,
): void {
  cm.register(
    'undo',
    {
      execute: () => {
        this.view.workbook.undoManager().undo();
        return true;
      },
    },
    90,
    true,
  );
  cm.register(
    'redo',
    {
      execute: () => {
        this.view.workbook.undoManager().redo();
        return true;
      },
    },
    89,
    true,
  );
  // macOS: the "delete"/redo modifier is Cmd, and Cmd+Shift+Z is the standard redo (the official
  // trial runs on a Mac maps it). Registered only on Mac so the measured PC Ctrl+Shift+Z stays a
  // no-op like the official's Windows build.
  if (isMacPlatform())
    cm.register(
      'redoShift',
      {
        execute: () => {
          this.view.workbook.undoManager().redo();
          return true;
        },
      },
      90,
      true,
      true,
    );
  // TASK 139 (battery `g1.clearValues_selection`): the trial command requires a `ranges` option —
  // the Delete chord supplies the current selections itself.
  // TASK 139 (battery `g1.clearValues_selection`): the trial command is inert without a
  // `ranges` option even through its own chord registration; the UI layers that DO clear the
  // selection (Mac Backspace below) pass `ranges` in the options they dispatch.
  cm.register(
    'clearValues',
    {
      canUndo: true,
      execute: (context, options, isUndo) =>
        commandConstants.clearValues.execute(context, options, isUndo) === true,
    },
    46,
  );
  cm.register(
    'startEdit',
    {
      execute: () => {
        this.startEdit();
        return true;
      },
    },
    113,
  );
  // TASK 157 item 3: F4 has NO chord registration — measured inert on the 19.2.5 trial
  // (`.probe/t157/k23-f4.mjs`); `changeFormulaReference` stays the headless no-op its constant
  // implements, exactly like the trial's.
  // TASK 112 (Windows Ctrl+D / Ctrl+R, measured on the trial): fill the selection from the
  // top (D) or left (R) cell of the block; formulas move relatively; undoable as one step.
  const fillKeys: [string, number, boolean][] = [
    ['fillDown', 68, true],
    ['fillRight', 82, false],
  ];
  for (const [name, key, vertical] of fillKeys) {
    // The undo entry is the fill transaction itself (one step for the whole block), so the key
    // command itself must not add a second one.
    cm.register(
      name,
      {
        canUndo: false,
        execute: () => {
          this._fillSelection(vertical);
          return true;
        },
      },
      key,
      true,
    );
  }
}
