import type { GeomCtx } from './shape-geometry-types.ts';
import { polygon } from './shape-path-primitives.ts';

/** Up-Down Arrow Callout: the trial draws a cross whose four arms end in arrow tips. */
export function crossArrow(g: GeomCtx): void {
  // Up-Down Arrow Callout: a plus whose vertical arms end in arrow tips while its horizontal
  // arms stay square (the star-like version does not read as a callout arrow).
  const half = 0.17;
  polygon(g, [
    [0.5, 0.02],
    [0.78, 0.26],
    [0.5 + half, 0.26],
    [0.5 + half, 0.5 - half],
    [1, 0.5 - half],
    [1, 0.5 + half],
    [0.5 + half, 0.5 + half],
    [0.5 + half, 0.74],
    [0.78, 0.74],
    [0.5, 0.98],
    [0.22, 0.74],
    [0.5 - half, 0.74],
    [0.5 - half, 0.5 + half],
    [0, 0.5 + half],
    [0, 0.5 - half],
    [0.5 - half, 0.5 - half],
    [0.5 - half, 0.26],
    [0.22, 0.26],
  ]);
}
