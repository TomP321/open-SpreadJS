import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { Worksheet } from '../../core-internals.ts';
import { rowFilterWriter } from '../../core-internals.ts';
import { activeRanges, activeSheet } from '../base.ts';

/* Trial (TASK 75 probe): the Filter button expands a single-cell selection to the
 * contiguous data region and records a visible filter button per column. */
function currentRegion(
  sheet: Worksheet,
  row: number,
  col: number,
): { row: number; col: number; rowCount: number; colCount: number } {
  const filled = (r: number, c: number): boolean => {
    const v = sheet.getValue(r, c);
    return v !== null && v !== undefined && v !== '';
  };
  if (!filled(row, col)) return { row, col, rowCount: 1, colCount: 1 };
  let top = row;
  while (top > 0 && filled(top - 1, col)) top--;
  let bottom = row;
  while (bottom + 1 < sheet.getRowCount() && filled(bottom + 1, col)) bottom++;
  let left = col;
  while (
    left > 0 &&
    [...Array(bottom - top + 1)].some((_, i) => filled(top + i, left - 1))
  )
    left--;
  let right = col;
  while (
    right + 1 < sheet.getColumnCount() &&
    [...Array(bottom - top + 1)].some((_, i) => filled(top + i, right + 1))
  )
    right++;
  return {
    row: top,
    col: left,
    rowCount: bottom - top + 1,
    colCount: right - left + 1,
  };
}

export function toggleFilter(d: Designer): void {
  const sheet = activeSheet(d);
  const range = activeRanges(sheet)[0];
  if (!range) return;
  let r = Math.max(0, range.row),
    c = Math.max(0, range.col);
  let rc = range.rowCount < 0 ? sheet.getRowCount() - r : range.rowCount;
  let cc = range.colCount < 0 ? sheet.getColumnCount() - c : range.colCount;
  if (rc <= 1 && cc <= 1) {
    const region = currentRegion(sheet, r, c);
    r = region.row;
    c = region.col;
    rc = region.rowCount;
    cc = region.colCount;
  }
  const GC = d.gc;
  const current = sheet.rowFilter();
  if (current) {
    current.filterButtonVisible(false);
    rowFilterWriter(sheet).rowFilter(null);
  } else {
    const filter = new GC.Spread.Sheets.Filter.HideRowFilter(
      new GC.Spread.Sheets.Range(r, c, rc, cc),
    );
    sheet.rowFilter(filter);
    filter.filterButtonVisible(true);
  }
}
