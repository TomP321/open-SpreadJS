import type { GeomCtx } from './shape-geometry-types.ts';
import { polygon, ellipse } from './shape-path-primitives.ts';

export function crossMark(g: GeomCtx): void {
  const { ctx, x, y, w, h } = g;
  const t = 0.18;
  ctx.moveTo(x, y + t * h);
  ctx.lineTo(x + (0.5 - t) * w, y + h / 2);
  ctx.lineTo(x, y + (1 - t) * h);
  ctx.lineTo(x + t * w, y + (1 - t) * h);
  ctx.lineTo(x + w / 2, y + (0.5 + t) * h);
  ctx.lineTo(x + (1 - t) * w, y + h);
  ctx.lineTo(x + w, y + (1 - t) * h);
  ctx.lineTo(x + (0.5 + t) * w, y + h / 2);
  ctx.lineTo(x + w, y + t * h);
  ctx.lineTo(x + (1 - t) * w, y + t * h);
  ctx.lineTo(x + w / 2, y + (0.5 - t) * h);
  ctx.lineTo(x + t * w, y);
  ctx.closePath();
}

export function divide(g: GeomCtx): void {
  // Division: a bar across the middle with open circle dots above and below, the dots
  // touching the box edges (trial measure 50x46).
  polygon(g, [
    [0, 0.44],
    [1, 0.44],
    [1, 0.56],
    [0, 0.56],
  ]);
  ellipse(g, 0.5, 0.1, 0.1, 0.1);
  ellipse(g, 0.5, 0.9, 0.1, 0.1);
}

/** Chart X / Chart Plus / Chart Star: a square key carrying 2, 4 or 8 spokes inside. */
export function chartSpokes(g: GeomCtx, mode: number): void {
  polygon(g, [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ]);
  const { ctx, x, y, w, h } = g;
  if (mode & 1) {
    ctx.moveTo(x, y + h / 2);
    ctx.lineTo(x + w, y + h / 2);
    ctx.moveTo(x + w / 2, y);
    ctx.lineTo(x + w / 2, y + h);
  }
  if (mode & 2) {
    ctx.moveTo(x, y);
    ctx.lineTo(x + w, y + h);
    ctx.moveTo(x + w, y);
    ctx.lineTo(x, y + h);
  }
}
