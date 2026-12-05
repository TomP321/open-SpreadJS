import type { Workbook } from './workbook.ts';
import { sheetAt, isRange } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';
import {
  selectionRects,
  forEachCell,
  clearCell,
} from './command-selection-rects.ts';
import { recordManualUndo } from './command-manual-undo.ts';

export const clearCommands: Record<string, SweepCommand> = {
  clear: {
    canUndo: false,
    execute(context, options) {
      // Built-ins receive the owning workbook via the public unknown command context.
      const wb = context as Workbook,
        sheet = sheetAt(wb, options);
      if (!sheet) return false;
      const rects: [number, number, number, number][] =
        options.range && isRange(options.range)
          ? [
              [
                options.range.row,
                options.range.col,
                options.range.rowCount,
                options.range.colCount,
              ],
            ]
          : selectionRects(sheet);
      if (!rects.length) return false;
      // Trial: `clear` is undoable even though its `canUndo` is false - the
      // trial records it in the undo manager itself (probe `cmd:clear-undo`).
      // TASK 139 (battery `g1.clear_selection` probe: a seeded #ff0000 backColor SURVIVES the
      // official `clear`, and the trial's undo-stack entry for `clear` is labeled 'clearValues'):
      // values only, recorded under the trial's cmd name.
      return recordManualUndo(wb, { ...options, cmd: 'clearValues' }, () => {
        for (const [row, col, rowCount, colCount] of rects)
          forEachCell(sheet, row, col, rowCount, colCount, (r, c) =>
            clearCell(sheet, r, c, true, false),
          );
        if (sheet.isEditing()) sheet.endEdit(true);
        return true;
      });
    },
  },
  clearAndEditing: {
    canUndo: false,
    execute(context, options) {
      // Built-ins receive the owning workbook via the public unknown command context.
      const wb = context as Workbook,
        sheet = sheetAt(wb, options);
      if (!sheet) return false;
      // TASK 139 (battery `g1.clearAndEditing`, official dBase=[] and no undo entry): headless
      // (no open editor) the trial command returns true and changes nothing; the clear+record
      // path is kept for the editing case the trial drives through its editor UI.
      if (!sheet.isEditing()) return true;
      const rects = selectionRects(sheet);
      if (!rects.length) return false;
      return recordManualUndo(wb, options, () => {
        for (const [row, col, rowCount, colCount] of rects)
          forEachCell(sheet, row, col, rowCount, colCount, (r, c) =>
            clearCell(sheet, r, c, true, true),
          );
        return true;
      });
    },
  },
};
