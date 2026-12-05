/*
 * Printing model: PaperSize / PrintInfo, page splitting (paginator) and the
 * browser print document. Contract: the public `GC.Spread.Sheets.Print`
 * namespace of @mescius/spread-sheets 19.2.5 (public d.ts plus the trial's
 * public runtime surface; the paper-size table and defaults were read from
 * the trial through that public surface). Linear sizes are hundredths of an
 * inch; the paginator converts to CSS pixels at 96 dpi for page geometry.
 */
export {
  HUNDREDTHS_TO_PX,
  paperSizePx,
  colLetters,
  quoteSheetName,
  printAreaFormula,
} from './print/units.ts';
export { PaperSize } from './print/paper-size.ts';
export type {
  PrintMargins,
  PageSectionOptions,
  PageHeaderFooterOptions,
  PageCustomHeaderFooterOptions,
  WatermarkItem,
  PageHeaderFooterInput,
} from './print/print-option-types.ts';
export { PRINT_INFO_DEFAULTS, PRINT_AREA_NAME } from './print/print-options.ts';
export { printCellHasContent, printTextAlign } from './print/cell-content.ts';
export { PrintInfo } from './print/print-info.ts';
export { SheetPageInfo } from './print/page-model.ts';
export type { AxisPageModel, PageModel } from './print/page-model.ts';
export { WorksheetPaginator } from './print/worksheet-paginator.ts';
export { WorkbookPaginator } from './print/workbook-paginator.ts';
export { parsePageRange } from './print/page-range.ts';
export { expandHeaderFooter } from './print/header-footer.ts';
export type { HeaderFooterSegment } from './print/header-footer.ts';
export { printPageStarts } from './print/page-starts.ts';
