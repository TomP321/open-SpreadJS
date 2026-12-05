import { PdfCanvasCore } from './pdf-canvas-core.ts';
import { IDENTITY_MATRIX, type Matrix } from './pdf-canvas-state.ts';
import { parseCssFont } from './pdf-fonts.ts';
import { type PdfPaintStyle } from './pdf-resources.ts';
import { normalizeStyle } from './pdf-canvas-color.ts';

export abstract class PdfCanvasAttributes extends PdfCanvasCore {
  /* ------------------------------------------------------- transform API */

  save(): void {
    this.stack.push({
      ...this.state,
      ctm: { ...this.state.ctm },
      lineDash: [...this.state.lineDash],
    });
    this.write('q\n');
  }
  restore(): void {
    const previous = this.stack.pop();
    if (!previous) this.count('restore:unbalanced');
    else this.state = previous;
    this.write('Q\n');
  }
  translate(x: number, y: number): void {
    const m = this.state.ctm;
    m.e += m.a * x + m.c * y;
    m.f += m.b * x + m.d * y;
  }
  scale(x: number, y: number): void {
    const m = this.state.ctm;
    m.a *= x;
    m.b *= x;
    m.c *= y;
    m.d *= y;
  }
  transform(
    a: number,
    b: number,
    c: number,
    d: number,
    e: number,
    f: number,
  ): void {
    const m = this.state.ctm;
    const { a: oa, b: ob, c: oc, d: od, e: oe, f: of } = m;
    m.a = oa * a + oc * b;
    m.b = ob * a + od * b;
    m.c = oa * c + oc * d;
    m.d = ob * c + od * d;
    m.e = oa * e + oc * f + oe;
    m.f = ob * e + od * f + of;
  }
  setTransform(
    a: number | Matrix,
    b?: number,
    c?: number,
    d?: number,
    e?: number,
    f?: number,
  ): void {
    if (typeof a === 'object' && a !== null)
      this.state.ctm = { a: a.a, b: a.b, c: a.c, d: a.d, e: a.e, f: a.f };
    else
      this.state.ctm = {
        a: a ?? 1,
        b: b ?? 0,
        c: c ?? 0,
        d: d ?? 1,
        e: e ?? 0,
        f: f ?? 0,
      };
  }
  resetTransform(): void {
    this.state.ctm = { ...IDENTITY_MATRIX };
  }
  getTransform(): Matrix {
    return { ...this.state.ctm };
  }

  /* -------------------------------------------------------- attribute API */

  get fillStyle(): PdfPaintStyle {
    return this.state.fillStyle;
  }
  set fillStyle(value: PdfPaintStyle) {
    this.state.fillStyle = normalizeStyle(value, this, 'fillStyle');
  }
  get strokeStyle(): PdfPaintStyle {
    return this.state.strokeStyle;
  }
  set strokeStyle(value: PdfPaintStyle) {
    this.state.strokeStyle = normalizeStyle(value, this, 'strokeStyle');
  }
  get lineWidth(): number {
    return this.state.lineWidth;
  }
  set lineWidth(value: number) {
    const width = Number(value);
    if (!(width > 0)) {
      this.count('lineWidth:invalid');
      return;
    }
    this.state.lineWidth = width;
  }
  get lineCap(): string {
    return this.state.lineCap;
  }
  set lineCap(value: string) {
    this.state.lineCap = value;
  }
  get lineJoin(): string {
    return this.state.lineJoin;
  }
  set lineJoin(value: string) {
    this.state.lineJoin = value;
  }
  get miterLimit(): number {
    return this.state.miterLimit;
  }
  set miterLimit(value: number) {
    this.state.miterLimit = Number(value) || 0;
  }
  get lineDashOffset(): number {
    return this.state.lineDashOffset;
  }
  set lineDashOffset(value: number) {
    this.state.lineDashOffset = Number(value) || 0;
  }
  setLineDash(dashes: number[]): void {
    const list = Array.isArray(dashes)
      ? dashes.map((v) => Math.max(0, Number(v) || 0))
      : [];
    this.state.lineDash = list.length % 2 ? [...list, ...list] : list;
  }
  getLineDash(): number[] {
    return [...this.state.lineDash];
  }
  get globalAlpha(): number {
    return this.state.globalAlpha;
  }
  set globalAlpha(value: number) {
    const alpha = Number(value);
    if (!Number.isFinite(alpha)) {
      this.count('globalAlpha:invalid');
      return;
    }
    this.state.globalAlpha = Math.max(0, Math.min(1, alpha));
  }
  /** Reported the way a browser reports it: normalized, sizes in px. */
  get font(): string {
    return `${this.state.italic ? 'italic ' : ''}${this.state.bold ? 'bold ' : ''}${this.num(this.state.fontSize)}px ${this.state.fontFamily}`;
  }
  set font(value: string) {
    const text = String(value ?? '');
    const parsed = parseCssFont(text);
    if (!parsed.parsed) {
      this.count('font:ignored');
      return;
    }
    this.state.bold = parsed.bold;
    this.state.italic = parsed.italic;
    this.state.fontSize = parsed.size;
    this.state.fontFamily = parsed.family;
  }
  get textAlign(): string {
    return this.state.textAlign;
  }
  set textAlign(value: string) {
    this.state.textAlign = value;
  }
  get textBaseline(): string {
    return this.state.textBaseline;
  }
  set textBaseline(value: string) {
    this.state.textBaseline = value;
  }
  get canvas(): { width: number; height: number } {
    return { width: this.width, height: this.height };
  }
}
