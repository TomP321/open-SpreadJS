import { sheetAt } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';

export const editorStatusCommands: Record<string, SweepCommand> = {
  cancelInput: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context, options);
      if (sheet?.isEditing()) sheet.endEdit(true);
      return undefined; // trial: null on a fresh workbook
    },
  },
  changeEditorStatus: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context, options);
      // The optional interaction hook is a runtime/private renderer capability, not part of the exposed view type.
      const view = sheet?._view() as
        { interaction?: { setEditorStatus?: () => void } } | undefined;
      if (!sheet?.isEditing() || !view?.interaction?.setEditorStatus)
        return false;
      view.interaction.setEditorStatus();
      return true;
    },
  },
  changeFormulaReference: {
    canUndo: false,
    execute(context, options) {
      /* TASK 157 item 3 (`.probe/t157/k23-f4.mjs` + the headless option probe): the 19.2.5 trial
       * answers `changeFormulaReference` with null (no change) for every option shape, headless
       * AND while a cell is being edited; its F4 key does nothing either. Excel's $-toggle is not
       * implemented by the trial, so the command stays an observable no-op here too. */
      const sheet = sheetAt(context, options);
      if (!sheet?.isEditing()) return undefined; // trial: null unless a cell is being edited (F4)
      return undefined;
    },
  },
};
