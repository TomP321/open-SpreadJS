import type { Workbook } from './workbook.ts';
import { sheetAt } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';
import { navigateActive } from './command-navigation-model.ts';

export const commitInputCommands: Record<string, SweepCommand> = {
  clipboardPaste: {
    canUndo: true,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      if (!sheet || !Array.isArray(options.pastedRanges) || !options.pastedRanges.length) return false; // trial: false without the option set
      // Trial observation (`cmd:clip-text`, `cmd:clip-range`): the command runs
      // but pastes nothing from `clipboardText`/`fromRanges` alone - the trial's
      // clipboard state is set by its UI copy flow only. We match that observable
      // behaviour; our clipboard UX goes through the DOM copy/paste handlers.
      return undefined;
    },
  },
  commitArrayFormula: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      if (sheet?.isEditing()) sheet.endEdit();
      return true; // trial: true even with no pending edit
    },
  },
  commitInput: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      if (!sheet?.isEditing()) return false; // trial: false on a fresh workbook
      sheet.endEdit();
      return true;
    },
  },
  commitInputNavigationDown: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      if (!sheet) return false;
      if (sheet.isEditing()) sheet.endEdit();
      navigateActive(sheet, 1, 0);
      return true;
    },
  },
  commitInputNavigationUp: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      if (!sheet) return false;
      if (sheet.isEditing()) sheet.endEdit();
      navigateActive(sheet, -1, 0);
      return true;
    },
  },
};
