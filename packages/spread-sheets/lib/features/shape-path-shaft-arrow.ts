import type { GeomCtx } from './shape-geometry-types.ts';
import { polygon } from './shape-path-primitives.ts';

/**
 * Block-arrow outline for the right/left/up/down/quad combinations.
 * Walks the boundary clockwise; each requested tip contributes a triangular
 * head whose base spans the whole box on that side.
 */
export function shaftArrow(
  g: GeomCtx,
  has: { up?: number; down?: number; left?: number; right?: number },
): void {
  const hw = 0.16; // half thickness of a shaft
  const hd = 0.3; // depth of an arrow head
  const hh = 0.5; // half width of an arrow head (the trial's barbs span the full adv box)
  const N = !!has.up,
    S = !!has.down,
    W = !!has.left,
    E = !!has.right;
  const arms = [N, S, W, E].filter(Boolean).length;
  if (arms === 1) {
    if (E)
      return polygon(g, [
        [0, 0.5 - hw],
        [1 - hd, 0.5 - hw],
        [1 - hd, 0.5 - hh],
        [1, 0.5],
        [1 - hd, 0.5 + hh],
        [1 - hd, 0.5 + hw],
        [0, 0.5 + hw],
      ]);
    if (W)
      return polygon(g, [
        [1, 0.5 - hw],
        [hd, 0.5 - hw],
        [hd, 0.5 - hh],
        [0, 0.5],
        [hd, 0.5 + hh],
        [hd, 0.5 + hw],
        [1, 0.5 + hw],
      ]);
    if (N)
      return polygon(g, [
        [0.5 - hw, 1],
        [0.5 - hw, hd],
        [0.5 - hh, hd],
        [0.5, 0],
        [0.5 + hh, hd],
        [0.5 + hw, hd],
        [0.5 + hw, 1],
      ]);
    return polygon(g, [
      [0.5 - hw, 0],
      [0.5 - hw, 1 - hd],
      [0.5 - hh, 1 - hd],
      [0.5, 1],
      [0.5 + hh, 1 - hd],
      [0.5 + hw, 1 - hd],
      [0.5 + hw, 0],
    ]);
  }
  if (arms === 2 && W && E) {
    return polygon(g, [
      [0, 0.5],
      [hd, 0.5 - hh],
      [hd, 0.5 - hw],
      [1 - hd, 0.5 - hw],
      [1 - hd, 0.5 - hh],
      [1, 0.5],
      [1 - hd, 0.5 + hh],
      [1 - hd, 0.5 + hw],
      [hd, 0.5 + hw],
      [hd, 0.5 + hh],
    ]);
  }
  if (arms === 2 && N && S) {
    return polygon(g, [
      [0.5, 0],
      [0.5 + hh, hd],
      [0.5 + hw, hd],
      [0.5 + hw, 1 - hd],
      [0.5 + hh, 1 - hd],
      [0.5, 1],
      [0.5 - hh, 1 - hd],
      [0.5 - hw, 1 - hd],
      [0.5 - hw, hd],
      [0.5 - hh, hd],
    ]);
  }
  if (arms === 4) {
    const q = 0.34; // quad heads are narrower than the single-arm heads
    return polygon(g, [
      [0.5, 0],
      [0.5 + q, hd],
      [0.5 + hw, hd],
      [0.5 + hw, 0.5 - hw],
      [1 - hd, 0.5 - hw],
      [1 - hd, 0.5 - q],
      [1, 0.5],
      [1 - hd, 0.5 + q],
      [1 - hd, 0.5 + hw],
      [0.5 + hw, 0.5 + hw],
      [0.5 + hw, 1 - hd],
      [0.5 + q, 1 - hd],
      [0.5, 1],
      [0.5 - q, 1 - hd],
      [0.5 - hw, 1 - hd],
      [0.5 - hw, 0.5 + hw],
      [hd, 0.5 + hw],
      [hd, 0.5 + q],
      [0, 0.5],
      [hd, 0.5 - q],
      [hd, 0.5 - hw],
      [0.5 - hw, 0.5 - hw],
      [0.5 - hw, hd],
      [0.5 - q, hd],
    ]);
  }
  // Three arms (Left-Right-Up Arrow): a horizontal double arrow with an upward arm
  // whose shaft runs to the bottom edge of the box. The trial keeps the three heads
  // clearly separated (TASK 60 item 3), so the heads and shafts are slimmer here.
  const hd3 = 0.24,
    hh3 = 0.36,
    hw3 = 0.12;
  polygon(g, [
    [0, 0.5],
    [hd3, 0.5 - hh3],
    [hd3, 0.5 - hw3],
    [0.5 - hw3, 0.5 - hw3],
    [0.5 - hw3, hd3],
    [0.5 - hh3, hd3],
    [0.5, 0],
    [0.5 + hh3, hd3],
    [0.5 + hw3, hd3],
    [0.5 + hw3, 0.5 - hw3],
    [1 - hd3, 0.5 - hw3],
    [1 - hd3, 0.5 - hh3],
    [1, 0.5],
    [1 - hd3, 0.5 + hh3],
    [1 - hd3, 0.5 + hw3],
    [0.5 + hw3, 0.5 + hw3],
    [0.5 + hw3, 1],
    [0.5 - hw3, 1],
    [0.5 - hw3, 0.5 + hw3],
    [hd3, 0.5 + hw3],
    [hd3, 0.5 + hh3],
  ]);
}
