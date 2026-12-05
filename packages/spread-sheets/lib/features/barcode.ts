/*
 * Barcode symbologies for the cell-rendered BC_* formulas.
 *
 * QR Code (versions 1-10, byte mode, all EC levels, automatic mask selection),
 * EAN-13 / EAN-8, CODE39 / CODE93 / CODE128 (auto A/B/C) / GS1_128 / CODABAR,
 * DATAMATRIX (square ECC 200 up to 120x120, ASCII + Base 256) and PDF417
 * (text/numeric/byte compaction, EC levels 0..8) are real encoders written
 * from the public standards (see the headers of barcode-linear.ts,
 * barcode-datamatrix.ts and barcode-pdf417.ts). Only CODE49 still renders a
 * deterministic placeholder pattern (recorded in docs/DESIGNER.md Known gaps).
 */
export type {
  ModuleGrid,
  BarcodePaintSpec,
  BarcodeLayout,
} from './barcode-types.ts';
export {
  encodeCODE39,
  encodeCODE93,
  encodeCODE128,
  encodeGS1128,
  encodeCODABAR,
} from './barcode-linear.ts';
export { encodeDataMatrix } from './barcode-datamatrix.ts';
export { encodePDF417 } from './barcode-pdf417.ts';
export { encodeQR } from './barcode-qr.ts';
export { encodeEAN13, encodeEAN8 } from './barcode-ean.ts';
export { fallbackLinearModules, fallbackMatrix } from './barcode-fallback.ts';
export {
  linearModules,
  linearModuleString,
  moduleStringToRuns,
} from './barcode-linear-modules.ts';
export { barcodeLabel } from './barcode-label.ts';
export { matrixGrid } from './barcode-matrix-grid.ts';
export { barcodeShowsLabel, barcodeLayout } from './barcode-layout.ts';
export { drawBarcode } from './barcode-draw.ts';
