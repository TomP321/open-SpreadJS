import type { Worksheet } from '../worksheet.ts';
import { WorksheetPaginator } from './worksheet-paginator.ts';

/** Row/column indices that start a new printed page (used by the print line). */
export function printPageStarts(sheet: Worksheet): {
  rows: number[];
  cols: number[];
} {
  const paginator = new WorksheetPaginator(sheet);
  paginator.paginate();
  const seenRows = new Set<number>();
  const seenCols = new Set<number>();
  for (const page of paginator._models()) {
    if (page.rowPage.itemStart > 0) seenRows.add(page.rowPage.itemStart);
    if (page.columnPage.itemStart > 0) seenCols.add(page.columnPage.itemStart);
  }
  return {
    rows: [...seenRows].sort((a, b) => a - b),
    cols: [...seenCols].sort((a, b) => a - b),
  };
}
