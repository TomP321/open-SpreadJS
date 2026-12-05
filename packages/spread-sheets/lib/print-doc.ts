/*
 * Browser print pipeline: paints the paginated sheets from `PrintInfo` into a
 * hidden iframe and triggers the native print dialog. One canvas per page in a
 * `div.gc-printPage` wrapper, the page-break style and the `.grayscale` filter
 * for black-and-white all mirror the observable print document of the
 * reference component (structure observed at runtime, code authored here).
 */
import { collectPrintPages, sheetPrintModels } from './print/print-pages.ts';
import { collectPrintImages, loadPrintImages } from './print/print-images.ts';
import { paintPrintPage } from './print/paint-page.ts';

export type {
  PrintPaintStyle,
  PrintTargetContext,
} from './print/target-context.ts';
export { colLetters } from './print/column-letters.ts';
export { collectPrintImages, loadPrintImages };
export type { PageImageMap } from './print/print-images.ts';
export { pdfGeneralNumber } from './print/pdf-general-number.ts';
export { paintPrintPage };
export { cultureDateTimeText } from './print/culture-date-time.ts';
export type { PrintSheetPages } from './print/print-pages.ts';
export { collectPrintPages, sheetPrintModels };
export { printWorkbookAsync, printWorkbook } from './print/browser-document.ts';
export { getPrintLines, invalidatePrintLines } from './print/print-lines.ts';

/**
 * Symbol key under which the core exposes the print-preview page geometry and
 * painting primitives on the `GC.Spread.Sheets.Print` namespace (TASK 108, the
 * Designer backstage preview pane). Hidden from `Object.keys`, the same
 * internal-hook style as the IO file-parser hook.
 */
export const PRINT_PREVIEW_HOOK = Symbol.for('@sheetsmith/print-preview-api');

/** @internal Value installed at `GC.Spread.Sheets.Print[PRINT_PREVIEW_HOOK]`. */
export const printPreviewApi = {
  collectPrintPages,
  collectPrintImages,
  sheetPrintModels,
  loadPrintImages,
  paintPrintPage,
};
