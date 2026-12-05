import type { GeomCtx } from './shape-geometry-types.ts';
import { roundedRect, min, polygon } from './shape-path-primitives.ts';

/** Flowchart/document style path helpers. */
export function documentPath(g: GeomCtx): void {
  // Document: straight sides and top, the bottom edge sweeps down from the left, dips in the
  // middle and rises again to the right corner (trial measure 60x54 filling the box).
  const { ctx, x, y, w, h } = g;
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + h * 0.72);
  ctx.bezierCurveTo(
    x + w * 0.72,
    y + h * 0.98,
    x + w * 0.28,
    y + h,
    x,
    y + h * 0.85,
  );
  ctx.closePath();
}

export function stadium(g: GeomCtx): void {
  roundedRect(g, min(g.w, g.h) / 2);
}

/** Flowchart: Offline Storage - a funnel outline closed across the wide rim. */
export function offlineStorage(g: GeomCtx): void {
  polygon(g, [
    [0, 0],
    [1, 0],
    [0.5, 1],
  ]);
  const { ctx, x, y, w, h } = g;
  ctx.moveTo(x + 0.23 * w, y + 0.32 * h);
  ctx.lineTo(x + 0.77 * w, y + 0.32 * h);
}
