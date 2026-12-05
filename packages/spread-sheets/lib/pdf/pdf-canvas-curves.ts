import { PdfCanvasPath } from './pdf-canvas-path.ts';

export abstract class PdfCanvasCurves extends PdfCanvasPath {
  arc(
    x: number,
    y: number,
    radius: number,
    start: number,
    end: number,
    anticlockwise = false,
  ): void {
    const r = Number(radius);
    if (!Number.isFinite(r) || r < 0) {
      this.count('arc:invalid');
      return;
    }
    this.appendArc(x, y, r, r, Number(start), Number(end), anticlockwise, 0);
  }
  ellipse(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    rotation: number,
    start: number,
    end: number,
    anticlockwise = false,
  ): void {
    if (!(rx >= 0) || !(ry >= 0)) {
      this.count('ellipse:invalid');
      return;
    }
    this.appendArc(
      cx,
      cy,
      rx,
      ry,
      Number(start),
      Number(end),
      anticlockwise,
      Number(rotation) || 0,
    );
  }
  quadraticCurveTo(cx: number, cy: number, x: number, y: number): void {
    const x0 = this.lastX ?? cx,
      y0 = this.lastY ?? cy;
    this.bezierCurveTo(
      x0 + (2 / 3) * (cx - x0),
      y0 + (2 / 3) * (cy - y0),
      x + (2 / 3) * (cx - x),
      y + (2 / 3) * (cy - y),
      x,
      y,
    );
  }
  bezierCurveTo(
    c1x: number,
    c1y: number,
    c2x: number,
    c2y: number,
    x: number,
    y: number,
  ): void {
    if (this.lastX === null) this.moveTo(c1x, c1y);
    this.path.push(
      `${this.num(this.dx(c1x, c1y))} ${this.num(this.dy(c1x, c1y))} ` +
        `${this.num(this.dx(c2x, c2y))} ${this.num(this.dy(c2x, c2y))} ` +
        `${this.num(this.dx(x, y))} ${this.num(this.dy(x, y))} c\n`,
    );
    this.lastX = x;
    this.lastY = y;
  }
  arcTo(x1: number, y1: number, x2: number, y2: number, radius: number): void {
    const r = Number(radius);
    if (!Number.isFinite(r) || r < 0) {
      this.count('arcTo:invalid');
      return;
    }
    this.count('arcTo');
    const cx = this.lastX ?? x1,
      cy = this.lastY ?? y1;
    const from = Math.atan2(y1 - cy, x1 - cx);
    let delta = Math.atan2(y2 - y1, x2 - x1) - from;
    while (delta > Math.PI) delta -= 2 * Math.PI;
    while (delta < -Math.PI) delta += 2 * Math.PI;
    if (this.lastX === null) this.moveTo(cx, cy);
    else this.lineTo(x1, y1);
    this.appendArc(
      x1,
      y1,
      r,
      r,
      from + Math.PI / 2,
      from + Math.PI / 2 + delta,
      delta < 0,
      0,
    );
  }

  private appendArc(
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    start: number,
    end: number,
    anticlockwise: boolean,
    rotation: number,
  ): void {
    let delta = end - start;
    if (anticlockwise) {
      while (delta > 0) delta -= 2 * Math.PI;
      if (delta === 0) delta = -2 * Math.PI;
    } else {
      while (delta < 0) delta += 2 * Math.PI;
      if (delta === 0) delta = 2 * Math.PI;
    }
    const segments = Math.max(1, Math.ceil(Math.abs(delta) / (Math.PI / 2)));
    const step = delta / segments;
    const cos = Math.cos(rotation),
      sin = Math.sin(rotation);
    const at = (angle: number): [number, number] => {
      const ux = rx * Math.cos(angle),
        uy = ry * Math.sin(angle);
      return [cx + ux * cos - uy * sin, cy + ux * sin + uy * cos];
    };
    const tangent = (angle: number): [number, number] => {
      const ux = -rx * Math.sin(angle),
        uy = ry * Math.cos(angle);
      return [ux * cos - uy * sin, ux * sin + uy * cos];
    };
    for (let i = 0; i < segments; i++) {
      const a = start + step * i,
        b = a + step;
      const h = (4 / 3) * Math.tan((b - a) / 4);
      const [x1, y1] = at(a),
        [x2, y2] = at(b);
      const [t1x, t1y] = tangent(a),
        [t2x, t2y] = tangent(b);
      if (i === 0) {
        if (this.lastX === null) this.moveTo(x1, y1);
        else this.lineTo(x1, y1);
      }
      this.bezierCurveTo(
        x1 + h * t1x,
        y1 + h * t1y,
        x2 - h * t2x,
        y2 - h * t2y,
        x2,
        y2,
      );
    }
  }
}
