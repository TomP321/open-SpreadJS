import { parseColor } from '../colors.ts';

/** Paint style of the context: a CSS colour string, a gradient or a pattern. */
export type PdfPaintStyle = string | PdfLinearGradient | PdfPattern;

/** Axial (linear) gradient accepted by `fillStyle`/`strokeStyle`. */
export class PdfLinearGradient {
  readonly stops: { offset: number; rgb: number[]; alpha: number }[] = [];
  constructor(
    readonly x0: number,
    readonly y0: number,
    readonly x1: number,
    readonly y1: number,
  ) {}
  addColorStop(offset: number, color: string): void {
    const rgba = parseColor(String(color));
    if (!rgba) return;
    this.stops.push({
      offset: Math.max(0, Math.min(1, Number(offset) || 0)),
      rgb: [rgba[0] / 255, rgba[1] / 255, rgba[2] / 255],
      alpha: rgba[3],
    });
  }
}

/** Canvas pattern substitute: the average colour of the pattern source. */
export class PdfPattern {
  constructor(readonly color: string) {}
}
