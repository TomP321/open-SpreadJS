export type ModuleGrid = Uint8Array[];
export interface BarcodePaintSpec {
  /** 'QRCODE' | 'EAN13' | ... (symbology key without the BC_ prefix). */
  symbology: string;
  data: string;
  color?: string;
  backColor?: string;
  showLabel?: boolean;
  labelPosition?: string;
  /** QR error level 'L' | 'M' | 'Q' | 'H' (also mapped to PDF417 EC levels). */
  errorLevel?: string;
  /** QR version: 'auto' | 1..10. */
  version?: string | number;
  /** QR mask: 'auto' | 0..7. */
  mask?: string | number;
  quietZone?: { left: number; top: number; right: number; bottom: number };
  /** TASK 46: trial `BC_*` options that reach the encoders (see features/barcode-args.ts). */
  checkDigit?: boolean;
  /** Wide:narrow element ratio (the trial accepts 2 or 3 for Codabar/Code 39). */
  nwRatio?: number;
  /** Code 39 / Code 93 full-ASCII mode. */
  fullASCII?: boolean;
  /** Code 128 forced code set (trial `codeSet`). */
  codeSet?: number;
  /** PDF417 error-correction level 0..8 and requested symbol rows/columns. */
  pdfLevel?: number;
  pdfRows?: number;
  pdfColumns?: number;
  compact?: boolean;
  /** DataMatrix ECC200 symbol side. */
  symbolSize?: number;
}
/**
 * Fit-to-cell geometry of a barcode (mirrors the official layout, measured on
 * the trial 19.2.5: a 124x100 cell puts CODE128 bars at x=10..113 y=1..84 with
 * the label below, DataMatrix as a 12 px-inset square, PDF417 filling the cell
 * with a 3 px inset). Module widths may be fractional so the symbol always
 * fits inside the given cell rectangle; nothing is painted outside it.
 */
export interface BarcodeLayout {
  /** Dark (bar/module) bounding box in canvas pixels. */
  x: number;
  y: number;
  width: number;
  height: number;
  /** Module width; PDF417 rows use `rowHeight` for the vertical size. */
  module: number;
  rowHeight: number;
  /** Linear symbologies: bar/space run lengths in modules, starting dark. */
  runs?: number[];
  /** Matrix symbologies: the module grid to paint. */
  grid?: ModuleGrid;
  /** Quiet-zone padding (modules) around the drawn symbol, baked into x/y. */
  quiet?: { left: number; top: number; right: number; bottom: number };
  /** Label text rectangle when the label is shown (centred at `cx`). */
  label?: {
    text: string;
    cx: number;
    baseline: number;
    top: number;
    height: number;
  };
  /** Rectangle every painted pixel lies in (cell bounds). */
  clip: { x: number; y: number; width: number; height: number };
}
