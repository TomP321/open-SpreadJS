import type { GeomCtx } from './shape-geometry-types.ts';
import { ellipse, polygon } from './shape-path-primitives.ts';

export function donut(g: GeomCtx): void {
  ellipse(g);
  ellipse(g, 0.5, 0.5, 0.25, 0.25);
}

export function noSymbol(g: GeomCtx): void {
  ellipse(g);
  polygon(g, [
    [0.21, 0.075],
    [0.29, 0.025],
    [0.79, 0.925],
    [0.71, 0.975],
  ]);
}

/** Block Arc: a rainbow band whose outer ellipse spans the full adv box and whose inner
 *  ellipse is cut back to a smaller one, with flat radial ends on the baseline. */
export function blockArc(g: GeomCtx): void {
  const { ctx, x, y, w, h } = g;
  const cx = x + w / 2,
    cy = y + h;
  ctx.moveTo(x, cy);
  ctx.ellipse(cx, cy, w / 2, h * 0.96, 0, Math.PI, 0, false);
  ctx.lineTo(x + w * 0.78, cy);
  ctx.ellipse(cx, cy, w * 0.28, h * 0.5, 0, 0, Math.PI, true);
  ctx.closePath();
}
