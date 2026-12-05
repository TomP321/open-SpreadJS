import type { GeomCtx } from './shape-geometry-types.ts';
import { polygon, min } from './shape-path-primitives.ts';

export function frame(g: GeomCtx, t: number, openSide: number): void {
  const { ctx, x, y, w, h } = g;
  if (openSide === 1) {
    // Half frame: the band along the top and left edges. Both free ends taper to a point in
    // the trial (a short diagonal cut), so the shape reads as a frame, not as a plain L.
    const a = Math.min(0.2, t);
    polygon(g, [
      [0, 0],
      [1, 0],
      [1 - 1.5 * a, a],
      [a, a],
      [a, 1 - 1.5 * a],
      [0, 1],
    ]);
    return;
  }
  ctx.rect(x, y, w, h);
  const it = t * min(w, h);
  if (openSide === 4) ctx.rect(x + it, y + it, w - 2 * it, h - 2 * it);
  else {
    ctx.moveTo(x + it, y + it);
    ctx.lineTo(x + it, y + h - it);
    ctx.lineTo(x + w - it, y + h - it);
    ctx.lineTo(x + w - it, y + it);
    ctx.closePath();
  }
}

export function plus(g: GeomCtx, band: number): void {
  const b = band;
  polygon(g, [
    [b, 0],
    [1 - b, 0],
    [1 - b, b],
    [1, b],
    [1, 1 - b],
    [1 - b, 1 - b],
    [1 - b, 1],
    [b, 1],
    [b, 1 - b],
    [0, 1 - b],
    [0, b],
    [b, b],
  ]);
}

/** Plaque: a rectangle whose corners are cut by small inward scallops. */
export function plaque(g: GeomCtx): void {
  const { ctx, x, y, w, h } = g;
  const c = 0.22;
  const fx = (f: number): number => x + f * w;
  const fy = (f: number): number => y + f * h;
  ctx.moveTo(fx(0), fy(c));
  ctx.quadraticCurveTo(fx(c), fy(c), fx(c), fy(0));
  ctx.lineTo(fx(1 - c), fy(0));
  ctx.quadraticCurveTo(fx(1 - c), fy(c), fx(1), fy(c));
  ctx.lineTo(fx(1), fy(1 - c));
  ctx.quadraticCurveTo(fx(1 - c), fy(1 - c), fx(1 - c), fy(1));
  ctx.lineTo(fx(c), fy(1));
  ctx.quadraticCurveTo(fx(c), fy(1 - c), fx(0), fy(1 - c));
  ctx.closePath();
}
