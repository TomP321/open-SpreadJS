import type { Worksheet } from '../core-internals.ts';
import type { SheetSelectionResult } from './special-selection-ranges.ts';
import type { Bounds } from '../data-engine.ts';
import { mergeRanges } from './special-selection-ranges.ts';
import { cellDiffers } from './cell-differs.ts';

/* TASK 149 (ex/gotospecial r-Row-differences/r-Column-differences-ok, official battery): the
 * trial's "Row differences" selects, IN EACH ROW, from the FIRST CELL THAT DIFFERS FROM THE
 * ROW'S FIRST CELL to the end of that row (Excel's `xlRowDifferences`); "Column differences"
 * is the column mirror. Equal starts on consecutive rows merge into one selection, and the
 * active cell moves to the first range's top-left. */
export function selectRowDifferences(
  sheet: Worksheet,
  scope: Bounds,
): SheetSelectionResult | null {
  const ranges: Bounds[] = [];
  for (let r = scope.row; r < scope.row + scope.rowCount; r++) {
    let start = -1;
    for (let c = scope.col + 1; c < scope.col + scope.colCount; c++) {
      if (cellDiffers(sheet, r, c, r, scope.col)) {
        start = c;
        break;
      }
    }
    if (start >= 0)
      ranges.push({
        row: r,
        col: start,
        rowCount: 1,
        colCount: scope.col + scope.colCount - start,
      });
  }
  return mergeRanges(ranges);
}
