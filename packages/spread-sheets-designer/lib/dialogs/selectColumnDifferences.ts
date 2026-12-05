import type { Worksheet } from '../core-internals.ts';
import type { SheetSelectionResult } from './special-selection-ranges.ts';
import type { Bounds } from '../data-engine.ts';
import { mergeRanges } from './special-selection-ranges.ts';
import { cellDiffers } from './cell-differs.ts';

export function selectColumnDifferences(
  sheet: Worksheet,
  scope: Bounds,
): SheetSelectionResult | null {
  const ranges: Bounds[] = [];
  for (let c = scope.col; c < scope.col + scope.colCount; c++) {
    let start = -1;
    for (let r = scope.row + 1; r < scope.row + scope.rowCount; r++) {
      if (cellDiffers(sheet, r, c, scope.row, c)) {
        start = r;
        break;
      }
    }
    if (start >= 0)
      ranges.push({
        row: start,
        col: c,
        rowCount: scope.row + scope.rowCount - start,
        colCount: 1,
      });
  }
  return mergeRanges(ranges);
}
