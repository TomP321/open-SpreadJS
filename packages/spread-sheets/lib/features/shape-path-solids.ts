import type { GeomCtx } from './shape-geometry-types.ts';
import { polygon } from './shape-path-primitives.ts';
import { frame } from './shape-path-frame.ts';

export function cylinder(g: GeomCtx): void {
  // Can: the side walls and the bottom bowl, plus the full top ellipse (as the trial draws it).
  // The bowl is an ellipse matching the cap, so the shape fills the box top to bottom.
  const { ctx, x, y, w, h } = g;
  const ry = Math.min(h * 0.16, w * 0.25);
  ctx.moveTo(x, y + ry);
  ctx.lineTo(x, y + h - ry);
  ctx.ellipse(x + w / 2, y + h - ry, w / 2, ry, 0, Math.PI, 0, true);
  ctx.lineTo(x + w, y + ry);
  ctx.closePath();
  ctx.moveTo(x + w, y + ry);
  ctx.ellipse(x + w / 2, y + ry, w / 2, ry, 0, 0, Math.PI * 2);
}

export function cube(g: GeomCtx): void {
  // Cube: the hexagonal silhouette plus the three inner edges of the front face; the trial
  // shows a flat front square with the top and right faces slanting up to the right.
  polygon(g, [
    [0, 0.28],
    [0.35, 0.02],
    [1, 0.02],
    [1, 0.72],
    [0.7, 0.98],
    [0, 0.98],
  ]);
  const { ctx, x, y, w, h } = g;
  ctx.moveTo(x, y + 0.28 * h);
  ctx.lineTo(x + 0.7 * w, y + 0.28 * h);
  ctx.lineTo(x + 0.7 * w, y + 0.98 * h);
  ctx.moveTo(x + 0.7 * w, y + 0.28 * h);
  ctx.lineTo(x + w, y + 0.02 * h);
}

export function bevel(g: GeomCtx): void {
  frame(g, 0.22, 4);
}
