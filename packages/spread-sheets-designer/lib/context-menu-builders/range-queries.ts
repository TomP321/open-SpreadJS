import type { Worksheet } from '../core-internals.ts';
import { internals, pivotTablesOf } from '../core-internals.ts';

/** True when the cell lies inside any pivot table's range (public PivotTable.getRange API:
 *  returns { page, content } — the content area is the on-sheet grid of the pivot). */
export function pivotAt(sheet: Worksheet, row: number, col: number): boolean {
  for (const pivot of pivotTablesOf(sheet).all()) {
    const ranges = [pivot.getRange()?.content, pivot.getRange()?.page].filter(
      (range) => !!range,
    );
    for (const r of ranges) {
      if (
        row >= r.row &&
        row < r.row + r.rowCount &&
        col >= r.col &&
        col < r.col + r.colCount
      )
        return true;
    }
  }
  return false;
}

/** True when any cell of the used range carries a hyperlink (drives Remove Hyperlinks visibility). */
export function hasHyperlinkInRange(sheet: Worksheet): boolean {
  const used = internals(sheet)._usedRange?.() ?? { row: 0, col: 0 };
  for (let r = 0; r <= used.row; r++)
    for (let c = 0; c <= used.col; c++)
      if (sheet.getHyperlink(r, c)) return true;
  return false;
}
