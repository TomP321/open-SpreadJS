import type { GeomCtx } from './shape-geometry-types.ts';
import { polygon } from './shape-path-primitives.ts';

/**
 * Arrow callouts (rightArrowCallout and friends): the trial draws the text body as a
 * rectangle with the arrow protruding from one (or several) of its sides.
 */
export function bandCallout(g: GeomCtx, kind: string): void {
  // Arrow callouts (rightArrowCallout and friends): the trial draws the text body out to the
  // adv box edges with the barbed arrow protruding from one (or several) sides, so the icon
  // fills its box (TASK 60 item 3 measures: 60x57 device for the single-head variants).
  const hw = 0.16,
    hd = 0.22,
    hh = 0.34;
  switch (kind) {
    case 'E':
      polygon(g, [
        [0, 0],
        [0.62, 0],
        [0.62, 0.5 - hw],
        [1 - hd, 0.5 - hw],
        [1 - hd, 0.5 - hh],
        [1, 0.5],
        [1 - hd, 0.5 + hh],
        [1 - hd, 0.5 + hw],
        [0.62, 0.5 + hw],
        [0.62, 1],
        [0, 1],
      ]);
      break;
    case 'W':
      polygon(g, [
        [1, 0],
        [0.38, 0],
        [0.38, 0.5 - hw],
        [hd, 0.5 - hw],
        [hd, 0.5 - hh],
        [0, 0.5],
        [hd, 0.5 + hh],
        [hd, 0.5 + hw],
        [0.38, 0.5 + hw],
        [0.38, 1],
        [1, 1],
      ]);
      break;
    case 'N':
      polygon(g, [
        [1, 1],
        [1, 0.38],
        [0.5 + hw, 0.38],
        [0.5 + hw, hd],
        [0.5 + hh, hd],
        [0.5, 0],
        [0.5 - hh, hd],
        [0.5 - hw, hd],
        [0.5 - hw, 0.38],
        [0, 0.38],
        [0, 1],
      ]);
      break;
    case 'S':
      polygon(g, [
        [0, 0],
        [0, 0.62],
        [0.5 - hw, 0.62],
        [0.5 - hw, 1 - hd],
        [0.5 - hh, 1 - hd],
        [0.5, 1],
        [0.5 + hh, 1 - hd],
        [0.5 + hw, 1 - hd],
        [0.5 + hw, 0.62],
        [1, 0.62],
        [1, 0],
      ]);
      break;
    case 'EW':
      polygon(g, [
        [0.36, 0],
        [0.64, 0],
        [0.64, 0.5 - hw],
        [1 - hd, 0.5 - hw],
        [1 - hd, 0.5 - hh],
        [1, 0.5],
        [1 - hd, 0.5 + hh],
        [1 - hd, 0.5 + hw],
        [0.64, 0.5 + hw],
        [0.64, 1],
        [0.36, 1],
        [0.36, 0.5 + hw],
        [hd, 0.5 + hw],
        [hd, 0.5 + hh],
        [0, 0.5],
        [hd, 0.5 - hh],
        [hd, 0.5 - hw],
        [0.36, 0.5 - hw],
      ]);
      break;
    case 'NS':
      polygon(g, [
        [0, 0.36],
        [0.5 - hw, 0.36],
        [0.5 - hw, hd],
        [0.5 - hh, hd],
        [0.5, 0],
        [0.5 + hh, hd],
        [0.5 + hw, hd],
        [0.5 + hw, 0.36],
        [1, 0.36],
        [1, 0.64],
        [0.5 + hw, 0.64],
        [0.5 + hw, 1 - hd],
        [0.5 + hh, 1 - hd],
        [0.5, 1],
        [0.5 - hh, 1 - hd],
        [0.5 - hw, 1 - hd],
        [0.5 - hw, 0.64],
        [0, 0.64],
      ]);
      break;
    default: {
      // quadArrowCallout: a plus-shaped body whose four arms end in barbed heads, filling
      // the whole adv box (the trial measures 60x60 device in the 20 px cell).
      polygon(g, [
        [0.5, 0],
        [0.84, 0.26],
        [0.64, 0.26],
        [0.64, 0.36],
        [0.74, 0.36],
        [0.74, 0.16],
        [1, 0.5],
        [0.74, 0.84],
        [0.74, 0.64],
        [0.64, 0.64],
        [0.64, 0.74],
        [0.84, 0.74],
        [0.5, 1],
        [0.16, 0.74],
        [0.36, 0.74],
        [0.36, 0.64],
        [0.26, 0.64],
        [0.26, 0.84],
        [0, 0.5],
        [0.26, 0.16],
        [0.26, 0.36],
        [0.36, 0.36],
        [0.36, 0.26],
        [0.16, 0.26],
      ]);
      break;
    }
  }
}
