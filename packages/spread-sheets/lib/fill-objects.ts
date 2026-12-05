/* TASK 111: cell backgrounds written by the trial's Format Cells > Fill dialog can be
 * objects, not color strings:
 *   pattern  — { type: 1..18 (PatternType), patternColor, backgroundColor }
 *   gradient — { degree, stops: [{color, position}] } (linear, CSS-like angle:
 *              0 = bottom→top, 90 = left→right, probed on the trial) or
 *              { type: 'path', left, top, right, bottom, stops } (From corner = 0,
 *              From center = 0.5 — probed on the trial).
 * Pattern geometry was pixel-measured on the trial (4px period, 2px ink for the dark
 * line/grid families, full ink for solid); the remaining families follow the same
 * dark=2px / light=1px square-wave model. Drawn entirely by our own code. */

import type { ColorFn, GradientStop } from './fill-object-types.ts';
import { paintGradient } from './fill-gradient.ts';
import { paintPattern } from './fill-pattern.ts';

export function isFillObject(backColor: unknown): boolean {
  return !!backColor && typeof backColor === 'object';
}

/** Paint an object backColor over the rect; the caller keeps its clip/rect choices.
 * `ax`/`ay` are the cell origin the pattern waves anchor to when the rect itself is a
 * bleed box (the caller expands fills by a pixel to swallow gridlines). */
export function paintFillObject(
  ctx: CanvasRenderingContext2D,
  back: Record<string, unknown>,
  x: number,
  y: number,
  w: number,
  h: number,
  resolve: ColorFn,
  ax = x,
  ay = y,
): void {
  // The open fill object contains gradient-stop records; the painter handles their optional fields.
  const stops = Array.isArray(back.stops)
    ? (back.stops as GradientStop[])
    : undefined;
  if (stops && stops.length) {
    paintGradient(ctx, back, stops, x, y, w, h, resolve);
    return;
  }
  if (typeof back.type === 'number') {
    paintPattern(ctx, back, x, y, w, h, resolve, ax, ay);
    return;
  }
  // Unknown object shape: paint the base color if any (the trial falls back the same).
  const base = back.backgroundColor ?? back.color;
  if (typeof base === 'string') {
    ctx.fillStyle = resolve(base);
    ctx.fillRect(x, y, w, h);
  }
}
