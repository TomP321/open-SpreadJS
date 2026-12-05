import type { Workbook } from './workbook.ts';
import { sheetAt, num } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';
import { navigateActive } from './command-navigation-model.ts';

export const moveCellCommands: Record<string, SweepCommand> = {
  moveSheet: {
    canUndo: false,
    execute(context, options) {
      // Built-ins receive the owning workbook via the public unknown command context.
      const wb = context as Workbook;
      const targetIndex = num(options.targetIndex);
      const sheet = wb.getSheetFromName(String(options.sheetName));
      if (!sheet || targetIndex === undefined) return false;
      return wb.changeSheetIndex(
        sheet.name(),
        Math.max(0, Math.min(wb.getSheetCount() - 1, targetIndex)),
      );
    },
  },
  moveToNextCell: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context, options);
      if (!sheet) return false;
      if (sheet.isEditing()) sheet.endEdit();
      navigateActive(sheet, 0, 1);
      return true;
    },
  },
  moveToNextCellThenControl: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context, options);
      if (!sheet) return false;
      if (sheet.isEditing()) sheet.endEdit();
      navigateActive(sheet, 0, 1);
      return true; // trial isolated value: true (probe `cmd:isolated`)
    },
  },
  moveToPreviousCell: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context, options);
      if (!sheet) return false;
      if (sheet.isEditing()) sheet.endEdit();
      navigateActive(sheet, 0, -1);
      return true;
    },
  },
  moveToPreviousCellThenControl: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context, options);
      if (!sheet) return false;
      if (sheet.isEditing()) sheet.endEdit();
      navigateActive(sheet, 0, -1);
      return { ignoreCancelDefault: true }; // trial isolated value (probe `cmd:isolated`)
    },
  },
};
