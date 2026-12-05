import type { Worksheet, Workbook, GCRoot } from './contract-types.ts';
import { extendView } from './view-helpers.ts';

/**
 * The core's print-preview primitives (TASK 108, backstage Print page), exposed
 * through the non-enumerable symbol hook the core installs on
 * `GC.Spread.Sheets.Print`. Undefined on a core without the hook.
 */
const PRINT_PREVIEW_HOOK = Symbol.for('@sheetsmith/print-preview-api');
export interface PrintPreviewPageModel {
  paperSize: { width: number; height: number };
  [key: string]: unknown;
}
export interface PrintPreviewRun {
  sheetIndex: number;
  sheet: Worksheet;
  pages: PrintPreviewPageModel[];
}
export interface PrintPreviewApiView {
  collectPrintPages(
    workbook: Workbook,
    sheetIndexes: number[],
  ): PrintPreviewRun[];
  collectPrintImages(sheet: Worksheet): string[];
  sheetPrintModels(sheet: Worksheet): PrintPreviewPageModel[];
  loadPrintImages(sources: string[]): Promise<Record<string, HTMLImageElement>>;
  paintPrintPage(
    ctx: unknown,
    sheet: Worksheet,
    page: PrintPreviewPageModel,
    images: Record<string, HTMLImageElement>,
    pageCount: number,
  ): void;
}
export function printPreviewApiOf(gc: GCRoot): PrintPreviewApiView | undefined {
  const ns = extendView<
    Record<symbol, unknown>,
    GCRoot['Spread']['Sheets']['Print']
  >(gc.Spread.Sheets.Print);
  const api = ns[PRINT_PREVIEW_HOOK];
  if (!api || typeof api !== 'object') return undefined;
  // The symbol hook is installed by the paired core with this interface.
  return api as PrintPreviewApiView;
}
