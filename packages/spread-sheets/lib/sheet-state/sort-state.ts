import type { Worksheet } from '../worksheet.ts';
import type { SortState } from './types.ts';

/** `getSortState`: `undefined` on a fresh sheet, `null` after `reset` (both trial values). */
export function getSortState(sheet: Worksheet): SortState | null | undefined {
  return sheet.sortStateValue;
}

/** Records the state the trial keeps for the last `sortRange` call. */
export function noteSortRange(
  sheet: Worksheet,
  row: number,
  col: number,
  rowCount: number,
  colCount: number,
  byRows: boolean,
  sortInfo: unknown[],
  succeeded: boolean,
): void {
  if (succeeded)
    sheet.sortStateValue = {
      row,
      col,
      rowCount,
      colCount,
      byRow: byRows,
      sortConditions: sortInfo,
    };
}
