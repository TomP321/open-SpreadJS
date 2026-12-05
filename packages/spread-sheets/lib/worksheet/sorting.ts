import type { Worksheet } from '../worksheet.ts';
import { sortRange as sortRangeImpl } from '../features/filters.ts';
import { noteSortRange } from '../sheet-state.ts';

export function sortWorksheetRange(
  sheet: Worksheet,
  row: number,
  column: number,
  rowCount: number,
  columnCount: number,
  byRows: boolean,
  sortInfo: unknown[],
  sortOption?: { sortByValue?: boolean; sortByColor?: boolean },
): boolean {
  // The public sortInfo accepts unknown entries; the sorting implementation interprets the supported shapes.
  const sorted = sortRangeImpl(
    sheet,
    row,
    column,
    rowCount,
    columnCount,
    byRows,
    sortInfo as Parameters<typeof sortRangeImpl>[6],
    sortOption,
  );
  noteSortRange(
    sheet,
    row,
    column,
    rowCount,
    columnCount,
    byRows,
    sortInfo,
    sorted,
  );
  return sorted;
}
