import { recordView, type Worksheet } from '../core-internals.ts';
import type { SheetSelectionResult } from './special-selection-ranges.ts';
import type { Bounds } from '../data-engine.ts';

export function selectVisibleCells(
  sheet: Worksheet,
  scope: Bounds,
): SheetSelectionResult | null {
  const view = recordView(sheet);
  const rowVisible = (row: number): boolean =>
    typeof view.getRowVisible === 'function'
      ? view.getRowVisible(row) !== false
      : true;
  const colVisible = (col: number): boolean =>
    typeof view.getColumnVisible === 'function'
      ? view.getColumnVisible(col) !== false
      : true;
  const ranges: Bounds[] = [];
  let start = -1,
    previous = -1;
  for (let r = scope.row; r < scope.row + scope.rowCount; r++) {
    if (rowVisible(r)) {
      if (start < 0) start = r;
      previous = r;
      continue;
    }
    if (start >= 0) {
      ranges.push({
        row: start,
        col: scope.col,
        rowCount: previous - start + 1,
        colCount: scope.colCount,
      });
      start = -1;
    }
  }
  if (start >= 0)
    ranges.push({
      row: start,
      col: scope.col,
      rowCount: previous - start + 1,
      colCount: scope.colCount,
    });
  const columns: Bounds[] = [];
  let cStart = -1,
    cPrevious = -1;
  for (let c = scope.col; c < scope.col + scope.colCount; c++) {
    if (colVisible(c)) {
      if (cStart < 0) cStart = c;
      cPrevious = c;
      continue;
    }
    if (cStart >= 0) {
      columns.push({
        row: scope.row,
        col: cStart,
        rowCount: scope.rowCount,
        colCount: cPrevious - cStart + 1,
      });
      cStart = -1;
    }
  }
  if (cStart >= 0)
    columns.push({
      row: scope.row,
      col: cStart,
      rowCount: scope.rowCount,
      colCount: cPrevious - cStart + 1,
    });
  // The trial intersects the visible row and column bands, like Excel.
  if (columns.length && ranges.length) {
    const bands: Bounds[] = [];
    for (const band of ranges)
      for (const column of columns)
        bands.push({
          row: band.row,
          col: column.col,
          rowCount: band.rowCount,
          colCount: column.colCount,
        });
    return bands.length
      ? { ranges: bands, active: { row: bands[0]!.row, col: bands[0]!.col } }
      : null;
  }
  const chosen = ranges.length ? ranges : columns;
  return chosen.length ? { ranges: chosen, active: chosen[0]! } : null;
}
