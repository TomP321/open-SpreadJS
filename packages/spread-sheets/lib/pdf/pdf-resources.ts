/* Shared resource interning and rasterisation for the PDF writer (Task 16).
 *
 * Everything a content stream may reference besides its operators lives here:
 * the base-14 font objects, the `/ExtGState` opacity objects, axial shadings
 * for canvas gradients, image XObjects (with an alpha `/SMask`), plus the
 * report of approximated drawing calls. Streams whose bytes are only known
 * after painting (images, page contents) are reserved here and compressed by
 * `PdfResourcePool.flush()`, because zlib via `CompressionStream` is async
 * while `paintPrintPage` is synchronous.
 */
export { PdfResourcePool } from './pdf-resource-pool.ts';
export {
  PdfPattern,
  PdfLinearGradient,
  type PdfPaintStyle,
} from './pdf-paint-style.ts';
export { createPdfReport, type PdfReport } from './pdf-report.ts';
export { rasterize, sourceSize, splitRgba, type Raster } from './pdf-raster.ts';
export { averageColor } from './pdf-pattern-color.ts';
