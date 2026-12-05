import { parseColor, type RGBA } from '../colors.ts';
import { PdfCanvasCurves } from './pdf-canvas-curves.ts';
import { PX_TO_PT } from './pdf-canvas-state.ts';
import { PdfLinearGradient, PdfPattern } from './pdf-resources.ts';
import { midColor, capOf, joinOf } from './pdf-canvas-color.ts';

export abstract class PdfCanvasPaint extends PdfCanvasCurves {
  /* ----------------------------------------------------------- paint ops */

  protected emit(ops: string[]): void {
    for (const op of ops) this.write(op);
  }

  protected writeColor(rgb: RGBA, stroke: boolean): void {
    this.write(
      `${rgb
        .slice(0, 3)
        .map((v) => this.num(v / 255))
        .join(' ')} ${stroke ? 'RG' : 'rg'}\n`,
    );
  }
  protected writeAlpha(alpha: number): void {
    const state = this.pool.extState(this.state.globalAlpha * alpha);
    if (state) this.write(`/${state.value} gs\n`);
  }
  private writeStrokeState(): void {
    const scale = PX_TO_PT * this.strokeScale();
    this.write(`${this.num(this.state.lineWidth * scale)} w\n`);
    const dash = this.state.lineDash.map((v) => this.num(v * scale));
    this.write(
      `[${dash.join(' ')}] ${this.num(this.state.lineDashOffset * scale)} d\n`,
    );
    this.write(
      `${capOf(this.state.lineCap)} J\n${joinOf(this.state.lineJoin)} j\n`,
    );
    this.write(`${this.num(this.state.miterLimit)} M\n`);
  }

  protected paintPath(mode: 'fill' | 'stroke', rule?: string): void {
    if (!this.path.length) return;
    const style =
      mode === 'fill' ? this.state.fillStyle : this.state.strokeStyle;
    if (style instanceof PdfLinearGradient) {
      if (mode === 'stroke') {
        // `sh` can only paint areas: stroke a gradient with its mid colour.
        this.count('stroke:gradient');
        this.writeColor(midColor(style.stops), true);
        this.writeStrokeState();
      } else {
        const coords = [
          this.dx(style.x0, style.y0),
          this.dy(style.x0, style.y0),
          this.dx(style.x1, style.y1),
          this.dy(style.x1, style.y1),
        ];
        const shading = this.pool.axialShading(coords, style.stops);
        if (!shading) {
          this.count('fill:empty-gradient');
          return;
        }
        const alpha = style.stops.length
          ? style.stops.reduce((sum, stop) => sum + stop.alpha, 0) /
            style.stops.length
          : 1;
        this.write('q\n');
        this.writeAlpha(alpha);
        this.emit(this.path);
        this.write(
          `${rule === 'evenodd' ? 'W*' : 'W'} n\n/${shading.value} sh\nQ\n`,
        );
        return;
      }
    } else {
      if (style instanceof PdfPattern)
        this.count(mode === 'fill' ? 'fill:pattern' : 'stroke:pattern');
      const rgba =
        style instanceof PdfPattern
          ? (parseColor(style.color) ?? [128, 128, 128, 1])
          : (parseColor(String(style)) ?? [0, 0, 0, 1]);
      this.writeColor(rgba, mode === 'stroke');
      this.writeAlpha(rgba[3]);
      if (mode === 'stroke') this.writeStrokeState();
    }
    this.emit(this.path);
    if (mode === 'fill') this.write(rule === 'evenodd' ? 'f*\n' : 'f\n');
    else this.write('S\n');
  }

  fill(rule?: string): void {
    this.paintPath('fill', rule);
  }
  stroke(): void {
    this.paintPath('stroke');
  }
  clip(rule?: string): void {
    if (!this.path.length) return;
    this.emit(this.path);
    this.write(`${rule === 'evenodd' ? 'W*' : 'W'} n\n`);
  }
}
