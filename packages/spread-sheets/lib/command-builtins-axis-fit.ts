import type { Workbook } from './workbook.ts';
import { sheetAt, num } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';
import { saveAxisSizes, restoreAxisSizes } from './command-axis-sizes.ts';

export const axisFitCommands: Record<string, SweepCommand> = {
  autoFitColumn: {
    canUndo: true,
    execute(context, options, isUndo) {
      // Built-ins receive the owning workbook via the public unknown command context.
      const wb = context as Workbook,
        sheet = sheetAt(wb, options);
      // Axis descriptors arrive through the open command options; preserve the existing array/coordinate guards.
      const columns = options.columns as { col?: number }[] | undefined;
      if (!sheet || !Array.isArray(columns) || !columns.length) return false;
      if (isUndo) {
        // Replay reads the saved command-specific state from the open options record.
        if (options._sizes)
          restoreAxisSizes(
            sheet,
            options._sizes as [number, number | undefined][],
            'col',
          );
        return true;
      }
      const cols: number[] = [];
      let applied = true;
      for (const entry of columns) {
        const col = num(entry?.col);
        if (col === undefined) {
          applied = false;
          continue;
        }
        cols.push(col);
      }
      options._sizes = saveAxisSizes(sheet, cols, 'col'); // TASK 139: capture BEFORE the fit, undo restores the pre-fit state
      let fitted = false;
      for (const col of cols) {
        try {
          const before = Number(sheet.getColumnWidth(col));
          sheet.autoFitColumn(col);
          if (Number(sheet.getColumnWidth(col)) !== before) fitted = true;
        } catch {
          applied = false;
        }
      }
      // TASK 139 (battery `g2.autoFit_calib`, official exec=false for the empty-column fit):
      // the trial reports failure and records nothing when no column actually fitted.
      return applied && fitted;
    },
  },
  autoFitRow: {
    canUndo: true,
    execute(context, options, isUndo) {
      // Built-ins receive the owning workbook via the public unknown command context.
      const wb = context as Workbook,
        sheet = sheetAt(wb, options);
      // Axis descriptors arrive through the open command options; preserve the existing array/coordinate guards.
      const rows = options.rows as { row?: number }[] | undefined;
      if (!sheet || !Array.isArray(rows) || !rows.length) return false;
      if (isUndo) {
        // Replay reads the saved command-specific state from the open options record.
        if (options._sizes)
          restoreAxisSizes(
            sheet,
            options._sizes as [number, number | undefined][],
            'row',
          );
        return true;
      }
      const rowList: number[] = [];
      let applied = true;
      for (const entry of rows) {
        const row = num(entry?.row);
        if (row === undefined) {
          applied = false;
          continue;
        }
        rowList.push(row);
      }
      options._sizes = saveAxisSizes(sheet, rowList, 'row'); // TASK 139: capture BEFORE the fit
      let fittedRows = false;
      for (const row of rowList) {
        try {
          const before = Number(sheet.getRowHeight(row));
          sheet.autoFitRow(row);
          if (Number(sheet.getRowHeight(row)) !== before) fittedRows = true;
        } catch {
          applied = false;
        }
      }
      return applied && fittedRows; // TASK 139 `g2.autoFit_calib`: an all-empty fit reports false and records nothing
    },
  },
};
