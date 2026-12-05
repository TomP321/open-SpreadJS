import type { Workbook } from './workbook.ts';
import { sheetAt, isRange } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';
import { withUndoSnapshot } from './command-snapshot.ts';
import { fillCells } from './command-fill-cells.ts';

export const fillCommands: Record<string, SweepCommand> = {
  fill: {
    canUndo: true,
    execute(context, options, isUndo) {
      // Built-ins receive the owning workbook via the public unknown command context.
      const wb = context as Workbook,
        sheet = sheetAt(wb, options);
      if (!sheet || !isRange(options.startRange) || !isRange(options.fillRange))
        return undefined; // trial: null without Range instances
      const start = options.startRange,
        fill = options.fillRange;
      // TASK 139 (battery `g1.fill_copy_down`/`g1.fill_series_down`/`g1.fill_no_type`, official
      // probes): the trial `fill` command selects the start∪fill bounding box on execute/redo and
      // the start range on undo; model cells change only for a documented AutoFillType value
      // (copyCells/fillSeries/fillFormattingOnly/fillWithoutFormatting/clearValues) — `auto` or an
      // absent type records the undo step without touching values.
      const unionRow = Math.min(start.row, fill.row),
        unionCol = Math.min(start.col, fill.col);
      const unionRowCount =
        Math.max(start.row + start.rowCount, fill.row + fill.rowCount) -
        unionRow;
      const unionColCount =
        Math.max(start.col + start.colCount, fill.col + fill.colCount) -
        unionCol;
      if (isUndo) {
        const restored = withUndoSnapshot(
          wb,
          options,
          true,
          [sheet],
          [[start.row, start.col, start.rowCount, start.colCount]],
          () => true,
        );
        if (restored)
          sheet.setSelection(
            start.row,
            start.col,
            start.rowCount,
            start.colCount,
          );
        return restored;
      }
      const rawType = options.autoFillType;
      const autoFillType =
        typeof rawType === 'number' && rawType >= 0 && rawType <= 4
          ? rawType
          : null;
      const overlaps =
        fill.row < start.row + start.rowCount &&
        start.row < fill.row + fill.rowCount &&
        fill.col < start.col + start.colCount &&
        start.col < fill.col + fill.colCount;
      // TASK 139 (battery `g1.fill_clear_values_type`, official `after.dBase` selection-free):
      // the trial does NOT extend the selection for a clearValues fill — only for fills that
      // write cells (copyCells/fillSeries/formatting variants) and for auto/absent types.
      if (autoFillType !== 4)
        sheet.setSelection(unionRow, unionCol, unionRowCount, unionColCount);
      if (overlaps)
        // Trial probe `cmd:fill-range`: a fill range overlapping the start range changes nothing and returns true.
        return withUndoSnapshot(
          wb,
          options,
          isUndo,
          [sheet],
          [[start.row, start.col, start.rowCount, start.colCount]],
          () => true,
        );
      const rawDirection = options.fillDirection;
      const vertical =
        typeof rawDirection === 'number'
          ? rawDirection === 2 || rawDirection === 3
          : fill.row !== start.row; // direction omitted: the fillRange geometry picks the axis (battery `g1.fill_up`)
      return withUndoSnapshot(
        wb,
        options,
        isUndo,
        [sheet],
        [
          [start.row, start.col, start.rowCount, start.colCount],
          [fill.row, fill.col, fill.rowCount, fill.colCount],
        ],
        () => {
          return fillCells(sheet, start, fill, autoFillType, vertical);
        },
      );
    },
  },
};
