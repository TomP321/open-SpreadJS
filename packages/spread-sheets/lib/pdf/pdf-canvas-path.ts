import { PdfCanvasAttributes } from './pdf-canvas-attributes.ts';

export abstract class PdfCanvasPath extends PdfCanvasAttributes {
  protected abstract paintPath(mode: 'fill' | 'stroke', rule?: string): void;
  protected abstract emit(ops: string[]): void;

  /* ------------------------------------------------------------- path API */

  beginPath(): void {
    this.path = [];
    this.lastX = null;
    this.lastY = null;
  }
  closePath(): void {
    this.path.push('h\n');
  }
  moveTo(x: number, y: number): void {
    this.path.push(`${this.num(this.dx(x, y))} ${this.num(this.dy(x, y))} m\n`);
    this.lastX = x;
    this.lastY = y;
  }
  lineTo(x: number, y: number): void {
    if (this.lastX === null) {
      this.moveTo(x, y);
      return;
    }
    this.path.push(`${this.num(this.dx(x, y))} ${this.num(this.dy(x, y))} l\n`);
    this.lastX = x;
    this.lastY = y;
  }
  rect(x: number, y: number, w: number, h: number): void {
    this.moveTo(x, y);
    this.lineTo(x + w, y);
    this.lineTo(x + w, y + h);
    this.lineTo(x, y + h);
    this.closePath();
  }
  fillRect(x: number, y: number, w: number, h: number): void {
    this.withTemporaryPath(() => {
      this.rect(x, y, w, h);
      this.paintPath('fill');
    });
  }
  strokeRect(x: number, y: number, w: number, h: number): void {
    this.withTemporaryPath(() => {
      this.rect(x, y, w, h);
      this.paintPath('stroke');
    });
  }
  /**
   * Canvas erases to transparent; a flattened page has nothing below it, so
   * this paints white (counted, and only reached on an opaque page).
   */
  clearRect(x: number, y: number, w: number, h: number): void {
    this.count('clearRect');
    this.withTemporaryPath(() => {
      this.rect(x, y, w, h);
      this.write('1 1 1 rg\n');
      this.emit(this.path);
      this.write('f\n');
    });
  }
  private withTemporaryPath(paint: () => void): void {
    const path = this.path,
      lastX = this.lastX,
      lastY = this.lastY;
    this.path = [];
    this.lastX = null;
    this.lastY = null;
    paint();
    this.path = path;
    this.lastX = lastX;
    this.lastY = lastY;
  }
}
