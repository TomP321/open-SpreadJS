import type { Worksheet } from '../worksheet.ts';
import { count, _worksheetDataChanged } from '../sheet-common.ts';
import { notImplemented } from '../not-implemented.ts';
import { Range } from '../primitives.ts';
import { announceSelectionPresence } from '../sheet-selection.ts';
import { Events } from '../events.ts';
import { VIEW } from './enums.ts';

export function resizeAxis(sheet: Worksheet, axis: 'row' | 'col', value: number, area: number, guardContent?: number): void {
    count(value);
    if (guardContent) notImplemented('Worksheet.setCount(guardContent)');
    const layout = axis === 'row' ? sheet._rowLayout(area) : sheet._columnLayout(area),
      old = layout.count;
    if (value < old) {
      sheet._resizeShifting = true;
      try {
        sheet.shift(axis, value, old - value, area, true, false, false);
      } finally {
        sheet._resizeShifting = false;
      }
    } else layout.resize(value);
    // The trial rebuilds the row/column collections on any resize whose count
    // changes (viewport areas and the header areas alike) and drops the
    // pending-change bookkeeping (dirty cells and inserted/deleted rows)
    // instead of shifting it - see .probe/report-item3o.json `resizedirty3`.
    if (value !== old) {
      sheet.dirty.clear();
      sheet.insertedRows.clear();
      sheet.deletedRows.clear();
      // TASK 134 (`batt6.setRowCountGrow/Shrink`, probe `setcolcount`): the trial announces a
      // count resize only as `WorksheetDataChanged` of type `count` — no Row/Column events.
      _worksheetDataChanged(sheet, 'count');
      // TASK 134 (probe `setRowCountShrink`, `batt6.setDataSource`): shrinking the row count
      // clamps the selections into the new grid — the trial announces the move through the
      // presence pair and, when the active cell moves, an `EnterCellInternal`.
      if (axis === 'row' && area === VIEW && value > 0) _clampSelectionsAfterResize(sheet);
    }
    sheet.invalidateLayout();
}

function _clampSelectionsAfterResize(sheet: Worksheet): void {
    const rows = sheet.getRowCount(),
      cols = sheet.getColumnCount(),
      oldSelections = sheet.getSelections(),
      clamped: Range[] = [];
    for (const selection of oldSelections) {
      const row = Math.min(selection.row, rows - 1);
      const rowCount = Math.min(selection.rowCount, rows - row);
      const col = Math.min(selection.col, cols - 1);
      const colCount = Math.min(selection.colCount, cols - col);
      if (rowCount > 0 && colCount > 0) clamped.push(new Range(row, col, rowCount, colCount));
    }
    const same =
      clamped.length === oldSelections.length &&
      clamped.every((range, index) => {
        const previous = oldSelections[index];
        return range.row === previous.row && range.col === previous.col && range.rowCount === previous.rowCount && range.colCount === previous.colCount;
      });
    if (same) return;
    sheet.selections = clamped;
    announceSelectionPresence(sheet, oldSelections, clamped);
    const activeRow = Math.min(sheet.activeRow, rows - 1),
      activeCol = Math.min(sheet.activeCol, cols - 1);
    if (activeRow !== sheet.activeRow || activeCol !== sheet.activeCol) {
      sheet.activeRow = activeRow;
      sheet.activeCol = activeCol;
      sheet._emit(Events.EnterCellInternal, { sheet: sheet, sheetArea: VIEW, sheetName: sheet.name(), row: activeRow, col: activeCol });
    }
}
