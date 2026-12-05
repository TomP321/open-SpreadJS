import { WorksheetPaginator } from '../print.ts';
import type { Worksheet } from '../worksheet.ts';
import { GC } from '../generated/enums.ts';

/** Page rectangles of one sheet for Workbook.pageInfo (TASK 46, trial shape). */
export function sheetPageInfos(sheet: Worksheet): Record<string, number>[] {
  if (!sheet.getUsedRange(GC.Spread.Sheets.UsedRangeType.all)) return []; // trial: an empty sheet has no pages
  // The trial's `pageInfo` describes the rendered sheet; a paginated report renders one page.
  const paginator = new WorksheetPaginator(sheet);
  paginator.paginate();
  return paginator._models().map((model) => ({
    row: model.rowPage.itemStart,
    column: model.columnPage.itemStart,
    rowCount: model.rowPage.itemEnd - model.rowPage.itemStart + 1,
    columnCount: model.columnPage.itemEnd - model.columnPage.itemStart + 1,
  }));
}
