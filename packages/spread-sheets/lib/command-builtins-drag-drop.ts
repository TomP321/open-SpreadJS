import type { Workbook } from './workbook.ts';
import { CopyToOptions, sheetAt, num } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';
import { forEachCell, clearCell, sameRect } from './command-selection-rects.ts';
import { withUndoSnapshot } from './command-snapshot.ts';

export const dragDropCommands: Record<string, SweepCommand> = {
  dragDrop: {
    canUndo: true,
    execute(context, options, isUndo) {
      // Built-ins receive the owning workbook via the public unknown command context.
      const wb = context as Workbook,
        sheet = sheetAt(wb, options);
      const fromRow = num(options.fromRow),
        fromColumn = num(options.fromColumn);
      const toRow = num(options.toRow),
        toColumn = num(options.toColumn);
      // TASK 139 (battery `g1.dragDrop_copy`: the official contract form is `columnCount`; the
      // `{colCount}` variant returns false on the trial): accept the documented name first.
      const rowCount = num(options.rowCount) ?? 1,
        colCount = num(options.columnCount) ?? num(options.colCount) ?? 1;
      if (
        !sheet ||
        fromRow === undefined ||
        fromColumn === undefined ||
        toRow === undefined ||
        toColumn === undefined
      )
        return false;
      const copy = options.copy !== false;
      const insert = options.insert === true;
      const applied = withUndoSnapshot(
        wb,
        options,
        isUndo,
        [sheet],
        [
          [fromRow, fromColumn, rowCount, colCount],
          [
            toRow,
            toColumn,
            rowCount + (insert ? rowCount : 0),
            colCount + (insert ? colCount : 0),
          ],
        ],
        () => {
          if (insert) {
            if (rowCount > 0) sheet.addRows(toRow, rowCount);
            if (colCount > 0) sheet.addColumns(toColumn, colCount);
          }
          // Trial probe `cmd:dragdrop-opts`: option 0 (default) copies values, formulas and styles.
          const flags =
            typeof options.option === 'number' && options.option !== 0
              ? options.option
              : CopyToOptions.all;
          sheet.copyTo(
            fromRow,
            fromColumn,
            toRow,
            toColumn,
            rowCount,
            colCount,
            flags,
          );
          if (
            !copy &&
            !(
              insert &&
              sameRect(fromRow, fromColumn, toRow, toColumn, rowCount, colCount)
            )
          ) {
            forEachCell(
              sheet,
              fromRow,
              fromColumn,
              rowCount,
              colCount,
              (r, c) => clearCell(sheet, r, c, true, true),
            );
          }
          return true;
        },
      );
      // TASK 139 (battery `g1.dragDrop_copy` official `u1.vb`: selection 2x2 = the source rect):
      // the trial's undo selects the SOURCE range; execute/redo leave the selection untouched.
      if (applied && isUndo === true)
        sheet.setSelection(fromRow, fromColumn, rowCount, colCount);
      // TASK 139 (battery `g1.dragDrop_copy`/`g1.dragDrop_move` official `after.dBase`
      // `selections.0 -> 3,3,2,2` + `activeRow/activeCol 3`): execute/redo move the selection AND
      // the active cell to the destination rect.
      if (applied && isUndo !== true) {
        sheet.setSelection(toRow, toColumn, rowCount, colCount);
        sheet.activeRow = toRow;
        sheet.activeCol = toColumn;
      }
      return applied;
    },
  },
};
