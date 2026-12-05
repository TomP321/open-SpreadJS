import type { GeomCtx } from './shape-geometry-types.ts';
import { min } from './shape-path-primitives.ts';

export function roundedRectTop(g: GeomCtx, r: number, _side: number): void {
  const { ctx, x, y, w, h } = g;
  r = Math.min(r, w / 2, h);
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

/** Walks a rectangle clockwise with independent corner radii. */
function cornerPath(
  g: GeomCtx,
  rTL: number,
  rTR: number,
  rBR: number,
  rBL: number,
): void {
  const { ctx, x, y, w, h } = g;
  const cap = (r: number): number => Math.max(0, Math.min(r, w / 2, h / 2));
  rTL = cap(rTL);
  rTR = cap(rTR);
  rBR = cap(rBR);
  rBL = cap(rBL);
  ctx.moveTo(x + rTL, y);
  ctx.lineTo(x + w - rTR, y);
  if (rTR) ctx.arcTo(x + w, y, x + w, y + rTR, rTR);
  ctx.lineTo(x + w, y + h - rBR);
  if (rBR) ctx.arcTo(x + w, y + h, x + w - rBR, y + h, rBR);
  ctx.lineTo(x + rBL, y + h);
  if (rBL) ctx.arcTo(x, y + h, x, y + h - rBL, rBL);
  ctx.lineTo(x, y + rTL);
  if (rTL) ctx.arcTo(x, y, x + rTL, y, rTL);
  ctx.closePath();
}

/** round2Same: both top corners rounded; round2Diag: TL and BR. */
export function roundedCorners(g: GeomCtx, mode: number): void {
  const r = min(g.w, g.h) * 0.18;
  if (mode === 1) cornerPath(g, r, 0, r, 0);
  else cornerPath(g, r, r, 0, 0);
}
