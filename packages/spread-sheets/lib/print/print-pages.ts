import type { Workbook } from '../workbook.ts';
import type { Worksheet } from '../worksheet.ts';
import type { PageModel } from './page-model.ts';
import { parsePageRange } from './page-range.ts';
import { WorksheetPaginator } from './worksheet-paginator.ts';

/** Page descriptors per sheet, with the sheet's `pageRange` filter applied. */
export interface PrintSheetPages {
  sheetIndex: number;
  sheet: Worksheet;
  pages: PageModel[];
}

export function collectPrintPages(
  workbook: Workbook,
  sheetIndexes: number[],
): PrintSheetPages[] {
  const result: PrintSheetPages[] = [];
  for (const index of sheetIndexes) {
    const sheet = workbook.getSheet(index);
    if (!sheet) continue;
    const models = sheetPrintModels(sheet);
    const pageRange = String(sheet.printInfo().pageRange() ?? '');
    const keep = pageRange.trim()
      ? new Set(parsePageRange(pageRange, models.length))
      : null;
    const pages = keep ? models.filter((_, i) => keep.has(i + 1)) : models;
    result.push({ sheetIndex: index, sheet, pages });
  }
  return result;
}

/**
 * Page models of one sheet. A `ReportSheet` in a paginated preview contributes every report
 * page it wants printed (`options.printAllPages`, `printPageIndexes`): the sheet is re-rendered
 * page by page and each page paginates like an ordinary worksheet (TASK 48 hook).
 */
export function sheetPrintModels(sheet: Worksheet): PageModel[] {
  const paginate = () => {
    const paginator = new WorksheetPaginator(sheet);
    paginator.paginate();
    return paginator._models();
  };
  // These optional hooks belong to the ReportSheet subtype, not the base Worksheet contract.
  const report = sheet as Worksheet & {
    _printPageIndices?: () => number[] | undefined;
    currentPage?: (value?: number) => number;
  };
  const indexes = report._printPageIndices?.();
  if (!indexes?.length) return paginate();
  const restore = report.currentPage?.();
  const models: PageModel[] = [];
  try {
    for (const page of indexes) {
      report.currentPage?.(page);
      models.push(...paginate());
    }
  } finally {
    if (restore !== undefined) report.currentPage?.(restore);
  }
  return models;
}
