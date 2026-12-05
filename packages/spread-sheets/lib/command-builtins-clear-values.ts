import { GC } from './generated/enums.ts';
import { clearRange } from './sheet-shifts.ts';
import type { Workbook } from './workbook.ts';
import { Events } from './events.ts';
import { sheetAt, isRange } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';
import { expandRects } from './command-selection-rects.ts';
import { withUndoSnapshot } from './command-snapshot.ts';

export const clearValuesCommands: Record<string, SweepCommand> = {
  clearValues: {
    canUndo: true,
    execute(context, options, isUndo) {
      // Built-ins receive the owning workbook via the public unknown command context.
      const wb = context as Workbook,
        sheet = sheetAt(wb, options);
      if (!sheet) return false;
      const ranges = Array.isArray(options.ranges)
        ? options.ranges.filter(isRange)
        : [];
      // TASK 139 (battery `g1.clearValues_selection`: without a `ranges` option the official
      // command changes nothing — no selection fallback — yet still records a `clearValues`
      // undo step): succeed as a recorded no-op.
      if (!ranges.length) {
        options._undoAreas = [];
        return true;
      }
      // TASK 158 (battery `locked_delete`, both sides): Delete on a PROTECTED sheet changes
      // nothing when the selection holds no editable cell (`clearCell` skips the locked ones
      // through the guarded setters, so a mixed selection keeps them too).
      if (
        sheet.options.isProtected &&
        !ranges.some((range) => {
          for (
            let r = range.row;
            r < range.row + Math.max(1, range.rowCount);
            r++
          )
            for (
              let c = range.col;
              c < range.col + Math.max(1, range.colCount);
              c++
            )
              if (sheet._isEditableCell(r, c)) return true;
          return false;
        })
      )
        return true;
      const rects: [number, number, number, number][] = expandRects(
        sheet,
        ranges.map((r) => [r.row, r.col, r.rowCount, r.colCount]),
      );
      return withUndoSnapshot(
        wb,
        options,
        isUndo,
        [sheet],
        rects,
        () => {
          // TASK 138 (`e-delete`/`e-delete-range`, Windows): the trial's Delete runs a QUIET clear
          // (no per-cell CellChanged/ValueChanged), flushes the recalculation burst (RangeChanged
          // action 6) first, and then announces ONE `RangeChanged` with the clear action (2) per
          // selected rectangle — in that order.
          const cleared: {
            rect: [number, number, number, number];
            cells: { row: number; col: number }[];
          }[] = [];
          for (const [row, col, rowCount, colCount] of rects)
            cleared.push({
              rect: [row, col, rowCount, colCount],
              cells: clearRange(
                sheet,
                row,
                col,
                rowCount,
                colCount,
                GC.Spread.Sheets.SheetArea.viewport,
                GC.Spread.Sheets.StorageType.data,
                false,
              ),
            });
          for (const {
            rect: [row, col, rowCount, colCount],
            cells,
          } of cleared)
            sheet._emit(Events.RangeChanged, {
              sheet: sheet,
              sheetName: sheet.sheetName,
              row,
              col,
              rowCount,
              colCount,
              changedCells: cells,
              action: GC.Spread.Sheets.RangeChangedAction.clear,
              sheetArea: GC.Spread.Sheets.SheetArea.viewport,
              isUndo: wb._isUndoing() ?? false,
            });
          return true;
        },
        (undo) => {
          // TASK 143 (Mac battery `m-undo-delete`, re-confirmed on `?platform=win`): the trial's
          // undo replay of a Delete/Backspace clear re-announces the clear `RangeChanged` per
          // selected rectangle, right after the restore's recalculation burst.
          // Undo snapshots are stored in the open command options by the initial execution.
          const areas = (options._undoAreas ?? []) as {
            sheetName: string;
            changes: { row: number; col: number }[];
          }[];
          for (const [row, col, rowCount, colCount] of rects) {
            const changedCells = areas
              .flatMap((area) =>
                area.sheetName === sheet.name() ? area.changes : [],
              )
              .filter(
                (cell) =>
                  cell.row >= row &&
                  cell.row < row + rowCount &&
                  cell.col >= col &&
                  cell.col < col + colCount,
              )
              .map((cell) => ({ row: cell.row, col: cell.col }));
            sheet._emit(Events.RangeChanged, {
              sheet: sheet,
              sheetName: sheet.sheetName,
              row,
              col,
              rowCount,
              colCount,
              changedCells,
              action: GC.Spread.Sheets.RangeChangedAction.clear,
              sheetArea: GC.Spread.Sheets.SheetArea.viewport,
              isUndo: undo,
            });
          }
        },
      );
    },
  },
};
