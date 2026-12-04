/*
 * `PdfCanvasContext` (Task 16): a CanvasRenderingContext2D-compatible recorder
 * that turns the drawing calls of the print painter (`paintPrintPage`) into a
 * PDF content stream, so `Workbook.savePDF` exports exactly the vector drawing
 * that printing shows.
 *
 * Coordinate system: the print pipeline works in CSS pixels of a 96 dpi page
 * (`HUNDREDTHS_TO_PX` in `print.ts`), so one print pixel is 72/96 = 0.75 pt.
 * The canvas' y-down space is flipped into PDF's y-up user space once by
 * folding `PX_TO_PT` and the page height into the device matrix applied to
 * every coordinate; the content stream therefore needs no `cm` for the page.
 *
 * Approximations (counted in the shared `report`, warned in dev, documented in
 * docs/STATUS.md): gradients become axial shadings, patterns a solid average
 * colour, `clearRect` a white fill and gradient strokes a mid colour. Text is
 * drawn with the embedded TrueType font registered for the cell's family
 * (`PDFFontsManager.registerFont`, task 17); families without a registration
 * use the base-14 WinAnsi approximation, and only characters neither can
 * write become `?` (counted).
 */
export { PdfCanvasContext } from './pdf-canvas-recorder.ts';
export { PX_TO_PT, type PdfCanvasContextOptions } from './pdf-canvas-state.ts';

/** Re-exported so callers of the drawing context can build the same values. */
export {
  createPdfReport,
  PdfLinearGradient,
  PdfPattern,
  PdfResourcePool,
  type PdfPaintStyle,
  type PdfReport,
} from './pdf-resources.ts';
