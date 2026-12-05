import type { PdfLinearGradient, PdfPattern } from '../pdf/pdf-resources.ts';

/** Paint style accepted by the print target: a DOM context or the PDF recorder. */
export type PrintPaintStyle =
  string | CanvasGradient | CanvasPattern | PdfLinearGradient | PdfPattern;

/**
 * The 2D drawing surface of the print painter, as a typed structural contract:
 * a real `CanvasRenderingContext2D` (browser print) and `PdfCanvasContext`
 * (savePDF) both satisfy it, so the PDF path needs no cast.
 */
export interface PrintTargetContext {
  fillStyle: PrintPaintStyle;
  strokeStyle: PrintPaintStyle;
  lineWidth: number;
  font: string;
  textAlign: string;
  textBaseline: string;
  save(): void;
  restore(): void;
  beginPath(): void;
  closePath(): void;
  rect(x: number, y: number, w: number, h: number): void;
  clip(): void;
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  stroke(): void;
  setLineDash(segments: number[]): void;
  fillRect(x: number, y: number, w: number, h: number): void;
  drawImage(source: CanvasImageSource, dx: number, dy: number): void;
  drawImage(
    source: CanvasImageSource,
    dx: number,
    dy: number,
    dw: number,
    dh: number,
  ): void;
  createPattern(
    source: CanvasImageSource,
    repetition: string | null,
  ): CanvasPattern | PdfPattern | null;
  fillText(text: string, x: number, y: number): void;
  measureText(text: string): { width: number };
}

export interface RectXYWH {
  x: number;
  y: number;
  width: number;
  height: number;
}
