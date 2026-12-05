import type { DesignerApi as Designer } from '../../designer-api.ts';
import { internals } from '../../core-internals.ts';
import { activeSheet, selectionBounds } from '../base.ts';

export function sortSelection(d: Designer, ascending: boolean): void {
  const sheet = activeSheet(d);
  const anchorRow = Math.max(0, sheet.getActiveRowIndex()),
    anchorCol = Math.max(0, sheet.getActiveColumnIndex());
  // Like the trial, a cell inside a table sorts the whole table by the active column.
  let bounds = selectionBounds(sheet);
  let hasHeader: boolean | null = null;
  for (const table of sheet.tables.all()) {
    const r = table.range();
    if (
      anchorRow >= r.row &&
      anchorRow < r.row + r.rowCount &&
      anchorCol >= r.col &&
      anchorCol < r.col + r.colCount
    ) {
      bounds = {
        row: r.row,
        col: r.col,
        rowCount: r.rowCount,
        colCount: r.colCount,
      };
      hasHeader = table.showHeader() !== false;
      break;
    }
  }
  // Trial (TASK 75 sweep): even a 1-row selection records a `sortState`; the sort of a
  // single row is a data no-op, so do not bail out early here.
  // The trial treats the first row as a header only when every cell of it is a
  // non-empty string (and then sorts the remaining rows). TASK 107 (probe D on the trial:
  // a 1-row selection — the header row alone, or one text cell — keeps `rowCount:1` and is
  // never header-stripped, so the strip needs more than one row to begin with).
  if (hasHeader === null) {
    hasHeader = bounds.rowCount > 1;
    for (
      let c = bounds.col;
      hasHeader && c < bounds.col + bounds.colCount;
      c++
    ) {
      const value = sheet.getValue(bounds.row, c);
      if (typeof value !== 'string' || value.trim() === '') {
        hasHeader = false;
        break;
      }
    }
  }
  const start = hasHeader ? 1 : 0;
  // sortInfo.index is the SHEET column (trial contract), clamped into the sorted range.
  const index = Math.max(
    bounds.col,
    Math.min(bounds.col + bounds.colCount - 1, anchorCol),
  );
  sheet.sortRange(
    bounds.row + start,
    bounds.col,
    bounds.rowCount - start,
    bounds.colCount,
    true,
    [{ index, ascending }],
  );
  /* Trial (TASK 75 r4, true multi-selection probes): the ribbon sort records the state of
   * the SORTED range (header row excluded) — a 1x1 selection is the degenerate 1x1 case
   * the earlier probe mistook for the rule. The absolute active column goes into the
   * recorded condition's `index` (the trial stores it un-adjusted for the range). */
  internals(sheet).sortStateValue = {
    row: bounds.row + start,
    col: bounds.col,
    rowCount: bounds.rowCount - start,
    colCount: bounds.colCount,
    byRow: true,
    sortConditions: [{ index: anchorCol, ascending }],
  };
}
