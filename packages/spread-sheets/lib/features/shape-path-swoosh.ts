import type { GeomCtx } from './shape-geometry-types.ts';

/** Swoosh Arrow: a tapered band sweeping from the lower left up into an angled head. */
export function swooshArrow(g: GeomCtx): void {
  const { ctx, x, y, w, h } = g;
  const P = (fx: number, fy: number): [number, number] => [
    x + fx * w,
    y + fy * h,
  ];
  const c1 = P(0.16, 0.3),
    e1 = P(0.56, 0.22),
    tip = P(1, 0.02),
    e2 = P(0.74, 0.46),
    c2 = P(0.32, 0.62),
    e3 = P(0.34, 1),
    e4 = P(0.02, 1);
  ctx.moveTo(e4[0], e4[1]);
  ctx.quadraticCurveTo(c1[0], c1[1], e1[0], e1[1]);
  ctx.lineTo(tip[0], tip[1]);
  ctx.lineTo(e2[0], e2[1]);
  ctx.quadraticCurveTo(c2[0], c2[1], e3[0], e3[1]);
  ctx.closePath();
}
