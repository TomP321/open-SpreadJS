import type { GeomCtx } from './shape-geometry-types.ts';
import { polygon, min } from './shape-path-primitives.ts';

/** Regular polygon with `sides` vertices, first vertex at `startAngle` radians.
 *  TASK 60 item 3: the trial's gallery icons always fill their geometry box, so the
 *  generated vertices are rescaled so the extreme x/y touch the box edges. */
export function regularPolygon(
  g: GeomCtx,
  sides: number,
  startAngle = -Math.PI / 2,
  rx = 0.5,
  ry = 0.5,
): void {
  const pts: [number, number][] = [];
  for (let i = 0; i < sides; i++) {
    const a = startAngle + (i * 2 * Math.PI) / sides;
    pts.push([rx * Math.cos(a), ry * Math.sin(a)]);
  }
  polygon(g, normalize(pts));
}

/** Rescale a point list so its bounding box fills the [0,1] unit box (keeps aspect if the
 *  source is already square; the trial's preset geometry always spans its adv box). */
export function normalize(pts: [number, number][]): [number, number][] {
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const [x, y] of pts) {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  }
  const dx = x1 - x0 || 1,
    dy = y1 - y0 || 1;
  return pts.map(([x, y]) => [(x - x0) / dx, (y - y0) / dy]);
}

/** Extract/Merge: the trial paints these as a rounded (pill-cornered) triangle pointing
 *  up (Extract) or down (Merge), filling the adv box. */
export function roundedTriangle(g: GeomCtx, dir: number): void {
  const { ctx, x, y, w, h } = g;
  const r = min(w, h) * 0.07;
  const Y = (f: number): number => y + (dir > 0 ? f : 1 - f) * h;
  ctx.moveTo(x + 0.09 * w, Y(1));
  ctx.lineTo(x + 0.91 * w, Y(1));
  ctx.arcTo(x + 1.04 * w, Y(1.04), x + 0.64 * w, Y(0.24), r);
  ctx.lineTo(x + 0.62 * w, Y(0.16));
  ctx.arcTo(x + 0.5 * w, Y(-0.04), x + 0.38 * w, Y(0.16), r);
  ctx.lineTo(x + 0.36 * w, Y(0.24));
  ctx.arcTo(x - 0.04 * w, Y(1.04), x + 0.09 * w, Y(1), r);
  ctx.closePath();
}

export function hexagonHorizontal(g: GeomCtx): void {
  polygon(g, [
    [0.22, 0],
    [0.78, 0],
    [1, 0.5],
    [0.78, 1],
    [0.22, 1],
    [0, 0.5],
  ]);
}
