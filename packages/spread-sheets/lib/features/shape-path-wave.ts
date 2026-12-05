import type { GeomCtx } from './shape-geometry-types.ts';

/** Wave / Double Wave: a flag band whose top and bottom edges are parallel sine curves;
 *  the crests touch the box top and the troughs its bottom (trial measure). */
export function wave(g: GeomCtx, crests: number): void {
  const { ctx, x, y, w, h } = g;
  const step = w / crests;
  ctx.moveTo(x, y + h * 0.3);
  for (let i = 0; i < crests; i++) {
    ctx.quadraticCurveTo(
      x + step * (i + 0.25),
      y - h * 0.3,
      x + step * (i + 0.5),
      y + h * 0.3,
    );
    ctx.quadraticCurveTo(
      x + step * (i + 0.75),
      y + h * 0.9,
      x + step * (i + 1),
      y + h * 0.3,
    );
  }
  ctx.lineTo(x + w, y + h * 0.7);
  for (let i = crests - 1; i >= 0; i--) {
    ctx.quadraticCurveTo(
      x + step * (i + 0.75),
      y + h * 1.3,
      x + step * (i + 0.5),
      y + h * 0.7,
    );
    ctx.quadraticCurveTo(
      x + step * (i + 0.25),
      y + h * 0.1,
      x + step * i,
      y + h * 0.7,
    );
  }
  ctx.closePath();
}
