import type {
  PdfPaintStyle,
  PdfReport,
  PdfResourcePool,
} from './pdf-resources.ts';
import type { BASE14_FONTS } from './pdf-fonts.ts';

/** Print pixel (1/96 inch) -> PDF point. */
export const PX_TO_PT = 0.75;

export interface Matrix {
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
  f: number;
}

export const IDENTITY_MATRIX: Matrix = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };

export interface CanvasState {
  fillStyle: PdfPaintStyle;
  strokeStyle: PdfPaintStyle;
  lineWidth: number;
  lineDash: number[];
  lineDashOffset: number;
  lineCap: string;
  lineJoin: string;
  miterLimit: number;
  /** Normalized CSS shorthand, as a browser's `ctx.font` getter reports it. */
  fontString: string;
  bold: boolean;
  italic: boolean;
  /** Font size in CSS pixels (of the user space). */
  fontSize: number;
  fontFamily: string;
  textAlign: string;
  textBaseline: string;
  globalAlpha: number;
  ctm: Matrix;
}

export interface PdfCanvasContextOptions {
  /** Page width in print pixels. */
  width: number;
  /** Page height in print pixels. */
  height: number;
  pool: PdfResourcePool;
  report?: PdfReport;
}

export type Base14Key = keyof typeof BASE14_FONTS;
