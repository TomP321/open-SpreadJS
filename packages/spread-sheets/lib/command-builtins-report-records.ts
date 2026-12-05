import { num } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';
import { reportAt, reportSelectionCells } from './command-report-model.ts';

export const reportRecordsCommands: Record<string, SweepCommand> = {
  reportSheetAddRecord: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = reportAt(context, options);
      if (!sheet) return false;
      if (isUndo) {
        // Replay reads the saved command-specific state from the open options record.
        const state = options._reportState as
          { json: Record<string, unknown>; changes: unknown } | undefined;
        if (!state) return false;
        sheet._restoreUndoState(state);
        return true;
      }
      const row = num(options.activeRow) ?? sheet.getActiveRowIndex();
      const col = num(options.activeCol) ?? sheet.getActiveColumnIndex();
      if (!sheet._hasRecordCell(row, col)) return false;
      options._reportState = sheet._undoState();
      sheet.addRecordAt(row, col);
      return true;
    },
  },
  reportSheetDeleteRecord: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = reportAt(context, options);
      if (!sheet) return false;
      if (isUndo) {
        // Replay reads the saved command-specific state from the open options record.
        const state = options._reportState as
          { json: Record<string, unknown>; changes: unknown } | undefined;
        if (!state) return false;
        sheet._restoreUndoState(state);
        return true;
      }
      const row = num(options.activeRow) ?? sheet.getActiveRowIndex();
      const col = num(options.activeCol) ?? sheet.getActiveColumnIndex();
      if (!sheet._hasRecordCell(row, col)) return false;
      options._reportState = sheet._undoState();
      sheet.deleteRecordAt(row, col);
      return true;
    },
  },
  reportSheetResetCellValue: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = reportAt(context, options);
      if (!sheet) return false;
      if (isUndo) {
        // Replay reads the saved command-specific state from the open options record.
        for (const entry of (options._resetValues as {
          row: number;
          col: number;
          value: unknown;
        }[]) || [])
          sheet.updateCellValue(entry.row, entry.col, entry.value);
        return true;
      }
      const cells = reportSelectionCells(sheet, options.selections);
      if (!cells.length) return false;
      const saved: { row: number; col: number; value: unknown }[] = [];
      for (const [row, col] of cells) {
        const value = sheet.getValue(row, col);
        sheet.resetCellValue(row, col);
        if (!Object.is(value, sheet.getValue(row, col)))
          saved.push({ row, col, value });
      }
      options._resetValues = saved;
      return true;
    },
  },
};
