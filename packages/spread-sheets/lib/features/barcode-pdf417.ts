/*
 * PDF417 (ISO/IEC 15438:2001) stacked symbology encoder.
 *
 * Structure follows the standard: each row is
 *   start guard | left row indicator | data codewords | right row indicator | stop guard
 * with every codeword drawn from the per-cluster pattern tables (cluster =
 * row % 3; the tables are facts of the standard, kept in
 * barcode-pdf417-tables.ts). The high-level layer implements Text
 * compaction (submodes Alpha/Lower/Mixed/Punctuation with the shift/latch
 * codes of Table 6), Numeric compaction for long digit payloads (44-digit
 * runs as base-900 values) and Byte compaction (ISO-8859-1 single bytes or
 * UTF-8 for higher code points), error correction uses Reed-Solomon over
 * GF(929) with generator g(x) = (x-3)(x-3^2)...(x-3^k), k = 2^(level+1).
 */

import {
  PDF417_PATTERNS,
  PDF417_START,
  PDF417_STOP,
} from './barcode-pdf417-tables.ts';
import { LATCH_TEXT, pdf417HighLevel } from './barcode-pdf417-compaction.ts';
import {
  pdf417EcCodewordCount,
  pdf417ErrorCorrection,
} from './barcode-pdf417-ecc.ts';
import {
  rowIndicators,
  patternBits,
  pickDimensions,
} from './barcode-pdf417-dimensions.ts';
export type PDFGrid = Uint8Array[];
export { pdf417HighLevel } from './barcode-pdf417-compaction.ts';
export {
  pdf417Generator,
  pdf417ErrorCorrection,
  pdf417EcCodewordCount,
} from './barcode-pdf417-ecc.ts';
/**
 * Encode `text` as a PDF417 module grid (1 = dark). `level` is the EC level
 * 0..8 (default 2). Rows are returned top-to-bottom with each symbol row
 * repeated `rowHeight` module rows so the classic 1:3 row aspect survives the
 * square-module drawing path.
 */
export function encodePDF417(
  text: string,
  level = 2,
  rowHeight = 3,
  requested?: { rows?: number; columns?: number },
): PDFGrid | null {
  if (!text) return null;
  const payload = pdf417HighLevel(text);
  const ecCount = pdf417EcCodewordCount(level);
  // TASK 46: `BC_PDF417` rows/columns arguments (the trial honours them when the payload
  // fits); fall back to the automatic shape when they are absent or too small.
  const askedRows = requested?.rows;
  const askedCols = requested?.columns;
  const fits =
    askedRows !== undefined &&
    askedCols !== undefined &&
    askedRows >= 3 &&
    askedRows <= 90 &&
    askedCols >= 1 &&
    askedCols <= 92 &&
    payload.length + ecCount + 1 <= askedRows * askedCols;
  const chosen = fits
    ? {
        cols: askedCols!,
        rows: askedRows!,
        pad: askedRows! * askedCols! - (payload.length + ecCount + 1),
      }
    : pickDimensions(payload.length, ecCount);
  const { cols, rows, pad } = chosen;
  if (!rows || payload.length + ecCount + 1 + pad > 929) return null;
  // The first data codeword k counts every data codeword including itself.
  const data = [
    payload.length + pad + 1,
    ...payload,
    ...new Array<number>(pad).fill(LATCH_TEXT),
  ];
  const stream = [...data, ...pdf417ErrorCorrection(data, level)];
  const grid: PDFGrid = [];
  for (let row = 0; row < rows; row++) {
    const cluster = row % 3;
    const { left, right } = rowIndicators(row, rows, cols, level);
    const modules = patternBits(PDF417_START, 17);
    const push = (value: number): void => {
      modules.push(...patternBits(PDF417_PATTERNS[cluster][value], 17));
    };
    push(left);
    for (let c = 0; c < cols; c++) push(stream[row * cols + c]);
    push(right);
    modules.push(...patternBits(PDF417_STOP, 18));
    const rowLine = Uint8Array.from(modules);
    for (let h = 0; h < rowHeight; h++) grid.push(Uint8Array.from(rowLine));
  }
  return grid;
}
