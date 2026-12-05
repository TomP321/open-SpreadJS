import type { BarcodePaintSpec, BarcodeLayout } from './barcode-types.ts';
import { linearModules } from './barcode-linear-modules.ts';
import { matrixGrid } from './barcode-matrix-grid.ts';
import { fallbackLinearModules, fallbackMatrix } from './barcode-fallback.ts';
import { barcodeLabel } from './barcode-label.ts';
const MATRIX_SYMBOLOGIES = ['QRCODE', 'PDF417', 'DATAMATRIX', 'CODE49'];
const isLinearSymbology = (spec: BarcodePaintSpec): boolean =>
  !MATRIX_SYMBOLOGIES.includes(spec.symbology);
const isMatrixSymbology = (spec: BarcodePaintSpec): boolean =>
  MATRIX_SYMBOLOGIES.includes(spec.symbology);
/** Official default: linear codes draw the payload text under the bars. */
export const barcodeShowsLabel = (spec: BarcodePaintSpec): boolean =>
  spec.showLabel ?? isLinearSymbology(spec);
/** labelPosition 0/'top' draws the label above the bars; the official default is below. */
const labelAbove = (spec: BarcodePaintSpec): boolean =>
  /^(0|top|above)$/i.test(String(spec.labelPosition ?? ''));
export function barcodeLayout(
  spec: BarcodePaintSpec,
  x: number,
  y: number,
  w: number,
  h: number,
): BarcodeLayout | null {
  const clip = { x, y, width: w, height: h };
  if (isLinearSymbology(spec)) {
    const quiet = spec.quietZone ?? { left: 2, top: 1, right: 2, bottom: 1 };
    const runs = linearModules(spec) ?? fallbackLinearModules(spec.data);
    const dark = runs.reduce((a, b) => a + b, 0);
    const total = dark + quiet.left + quiet.right;
    const showLabel = barcodeShowsLabel(spec);
    // Official reserves ~16 % of the cell height (16 px of 100) for the label
    // and starts the bars 1 px below the cell top.
    const labelReserve = showLabel
      ? Math.min(16, Math.max(6, Math.round(h * 0.16)))
      : 0;
    const barHeight = Math.max(2, h - labelReserve - 1);
    const sideInset = Math.min(10, Math.max(0, Math.floor(w * 0.15)));
    const module = (w - 2 * sideInset) / total;
    const drawWidth = module * total;
    const startX = x + (w - drawWidth) / 2 + quiet.left * module;
    const topY = showLabel && labelAbove(spec) ? y + labelReserve : y + 1;
    const layout: BarcodeLayout = {
      x: startX,
      y: topY,
      width: module * dark,
      height: barHeight,
      module,
      rowHeight: barHeight,
      runs,
      quiet,
      clip,
    };
    if (showLabel) {
      const labelHeight = Math.max(9, labelReserve - 1);
      const top = labelAbove(spec) ? y : topY + barHeight;
      layout.label = {
        text: barcodeLabel(spec),
        cx: x + w / 2,
        baseline: top + labelHeight * 0.72,
        top,
        height: labelHeight,
      };
    }
    return layout;
  }
  if (!isMatrixSymbology(spec)) return null;
  const quiet = spec.quietZone ?? { left: 0, top: 0, right: 0, bottom: 0 };
  let grid = matrixGrid(spec);
  if (!grid)
    grid =
      spec.symbology === 'CODE49'
        ? fallbackMatrix(spec.data, 17)
        : fallbackMatrix(spec.data);
  const rows = grid.length;
  const cols = grid[0]?.length ?? rows;
  // Official insets measured on a 124x100 cell: DataMatrix 12 px, PDF417 3 px.
  let inset = 12;
  if (spec.symbology === 'PDF417') inset = 3;
  else if (spec.symbology === 'QRCODE') inset = 2;
  const totalCols = cols + quiet.left + quiet.right;
  const totalRows = rows + quiet.top + quiet.bottom;
  if (spec.symbology === 'PDF417') {
    // Rows are tall bars: width and height fit the cell independently.
    const module = (w - 2 * inset) / totalCols;
    const rowHeight = (h - 2 * inset) / totalRows;
    const startX = x + (w - module * totalCols) / 2 + quiet.left * module;
    const startY = y + (h - rowHeight * totalRows) / 2 + quiet.top * rowHeight;
    return {
      x: startX,
      y: startY,
      width: module * cols,
      height: rowHeight * rows,
      module,
      rowHeight,
      grid,
      clip,
    };
  }
  const module = Math.min(
    (w - 2 * inset) / totalCols,
    (h - 2 * inset) / totalRows,
  );
  const startX =
    spec.symbology === 'QRCODE'
      ? x + (w - module * totalCols) / 2 + quiet.left * module
      : x + inset + quiet.left * module; // DataMatrix: left-aligned like the official
  const startY = y + (h - module * totalRows) / 2 + quiet.top * module;
  return {
    x: startX,
    y: startY,
    width: module * cols,
    height: module * rows,
    module,
    rowHeight: module,
    grid,
    clip,
  };
}
