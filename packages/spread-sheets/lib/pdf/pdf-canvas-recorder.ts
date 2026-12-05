import { PdfCanvasText } from './pdf-canvas-text.ts';
import type { PdfCanvasContextOptions } from './pdf-canvas-state.ts';
import {
  averageColor,
  PdfLinearGradient,
  PdfPattern,
  rasterize,
  sourceSize,
} from './pdf-resources.ts';
import { PdfDict, PdfName, deflate } from './pdf-writer.ts';

/**
 * A 2D drawing context that records PDF operators instead of painting pixels.
 * Only the subset used by the print pipeline (and the cell renderer) is real;
 * everything else is counted in the report so nothing fails silently.
 */
export class PdfCanvasContext extends PdfCanvasText {
  constructor(options: PdfCanvasContextOptions) {
    super(options);
  }

  /* ------------------------------------------------------- image and misc */

  drawImage(source: CanvasImageSource, ...args: number[]): void {
    const cropped = args.length >= 8;
    const rect = cropped
      ? {
          sx: args[0]!,
          sy: args[1]!,
          sw: args[2]!,
          sh: args[3]!,
          dx: args[4]!,
          dy: args[5]!,
          dw: args[6]!,
          dh: args[7]!,
        }
      : {
          sx: 0,
          sy: 0,
          sw: 0,
          sh: 0,
          dx: args[0]!,
          dy: args[1]!,
          dw: args[2] ?? 0,
          dh: args[3] ?? 0,
        };
    const size = sourceSize(source);
    if (!size) {
      this.count('drawImage:unsized-source');
      return;
    }
    if (!rect.dw || !rect.dh) {
      rect.dw = size.width;
      rect.dh = size.height;
    }
    const whole = !cropped && rect.sx <= 0 && rect.sy <= 0;
    if (whole) {
      rect.sw = size.width;
      rect.sh = size.height;
    } else if (!rect.sw || !rect.sh) {
      rect.sw = size.width - rect.sx;
      rect.sh = size.height - rect.sy;
    }
    if (!whole) this.count('drawImage:cropped');
    let name = whole ? this.pool.imageForSource(source)?.name : undefined;
    if (!name) {
      const raster = rasterize(
        source,
        rect.sx,
        rect.sy,
        rect.sw,
        rect.sh,
        (key) => this.count(key),
      );
      if (!raster) return;
      name = this.pool.addImage(
        whole ? source : null,
        raster.rgb,
        raster.alpha,
        raster.width,
        raster.height,
      ).value;
    }
    // Corners of the drawn rectangle in device space (y up).
    const ax = this.dx(rect.dx, rect.dy),
      ay = this.dy(rect.dx, rect.dy);
    const ux = this.dx(rect.dx + rect.dw, rect.dy) - ax,
      uy = this.dy(rect.dx + rect.dw, rect.dy) - ay;
    const vx = this.dx(rect.dx, rect.dy + rect.dh) - ax,
      vy = this.dy(rect.dx, rect.dy + rect.dh) - ay;
    const ox = ax + vx,
      oy = ay + vy;
    this.write('q\n');
    // The image XObject fills the unit square with its bottom-left sample at the
    // origin: translate to the bottom-left corner, x along the drawn top edge,
    // and the image's up axis against the canvas' y-down vector.
    this.write(
      `${this.num(ux)} ${this.num(uy)} ${this.num(-vx)} ${this.num(-vy)} ${this.num(ox)} ${this.num(oy)} cm\n`,
    );
    this.writeAlpha(1);
    this.write(`/${name} Do\nQ\n`);
  }

  createLinearGradient(
    x0: number,
    y0: number,
    x1: number,
    y1: number,
  ): PdfLinearGradient {
    return new PdfLinearGradient(x0, y0, x1, y1);
  }
  createRadialGradient(
    x0: number,
    y0: number,
    r0: number,
    x1: number,
    y1: number,
    r1: number,
  ): PdfLinearGradient {
    this.count('createRadialGradient');
    return new PdfLinearGradient(x0 - r1 - r0, y0, x1 + r1 + r0, y1);
  }
  createConicGradient(start: number, x: number, y: number): PdfLinearGradient {
    this.count('createConicGradient');
    void start;
    return new PdfLinearGradient(x, y, x + 1, y);
  }
  createPattern(source: unknown, repetition?: string | null): PdfPattern {
    void repetition;
    return new PdfPattern(averageColor(source, (key) => this.count(key)));
  }

  /* ------------------------------------------------------------- finish */

  /** Raw (uncompressed) content stream bytes of this page. */
  contentData(): Uint8Array {
    return new TextEncoder().encode(this.out.join(''));
  }

  /** Compress this page's content stream into the writer. */
  async finish(): Promise<void> {
    const { data, compressed } = await deflate(this.contentData());
    const dict = new PdfDict();
    if (compressed) dict.set('Filter', new PdfName('FlateDecode'));
    this.pool.writer.setStream(this.contentObject, dict, data);
  }
}
