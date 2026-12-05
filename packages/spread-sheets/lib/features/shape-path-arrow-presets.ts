import type { GeomCtx } from './shape-geometry-types.ts';
import { polygon } from './shape-path-primitives.ts';
import { shaftArrow } from './shape-path-shaft-arrow.ts';
import { chevronLike } from './shape-path-symbols.ts';
import { crossArrow } from './shape-path-cross-arrow.ts';
import { curvedArrowBand } from './shape-path-curved-band.ts';
import { bandCallout } from './shape-path-band-callout.ts';
import {
  leftCircularArrow,
  curvedArrow,
} from './shape-path-circular-arrows.ts';
import { bentBand, uTurnBand } from './shape-path-bent-arrow.ts';
import { swooshArrow } from './shape-path-swoosh.ts';
import { ringArrow } from './shape-path-ring-arrow.ts';

export function shapePathArrows(g: GeomCtx, prst: string): boolean {
  switch (prst) {
    case 'leftCircularArrow':
      leftCircularArrow(g);
      return true;
    case 'leftRightCircularArrow':
      curvedArrow(g, 'leftright');
      return true;
    case 'swooshArrow':
      swooshArrow(g);
      return true;
    case 'rightArrow':
      shaftArrow(g, { right: 1 });
      return true;
    case 'leftArrow':
      shaftArrow(g, { left: 1 });
      return true;
    case 'upArrow':
      shaftArrow(g, { up: 1 });
      return true;
    case 'downArrow':
      shaftArrow(g, { down: 1 });
      return true;
    case 'leftRightArrow':
      shaftArrow(g, { left: 1, right: 1 });
      return true;
    case 'upDownArrow':
      shaftArrow(g, { up: 1, down: 1 });
      return true;
    case 'quadArrow':
      shaftArrow(g, { up: 1, down: 1, left: 1, right: 1 });
      return true;
    case 'leftRightUpArrow':
      shaftArrow(g, { up: 1, left: 1, right: 1 });
      return true;
    case 'bentArrow':
      bentBand(g);
      return true;
    case 'bentUpArrow':
      polygon(g, [
        [0.75, 0.05],
        [1, 0.35],
        [0.87, 0.35],
        [0.87, 1],
        [0.05, 1],
        [0.05, 0.75],
        [0.63, 0.75],
        [0.63, 0.35],
        [0.5, 0.35],
      ]);
      return true;
    case 'uTurnArrow':
      uTurnBand(g);
      return true;
    case 'leftUpArrow':
      polygon(g, [
        [0.72, 0.02],
        [0.98, 0.3],
        [0.84, 0.3],
        [0.84, 1],
        [0.6, 1],
        [0.6, 0.7],
        [0.34, 0.7],
        [0.34, 0.82],
        [0.02, 0.55],
        [0.34, 0.28],
        [0.34, 0.4],
        [0.6, 0.4],
        [0.6, 0.3],
        [0.46, 0.3],
      ]);
      return true;
    case 'curvedRightArrow':
      curvedArrowBand(g, 0);
      return true;
    case 'curvedLeftArrow':
      curvedArrowBand(g, 1);
      return true;
    case 'curvedUpArrow':
      curvedArrowBand(g, 2);
      return true;
    case 'curvedDownArrow':
      curvedArrowBand(g, 3);
      return true;
    case 'stripedRightArrow': {
      // The trial splits the shaft with two full-height divider lines, not filled blocks.
      shaftArrow(g, { right: 1 });
      const { ctx, x: sx, y: sy, w: sw, h: sh } = g;
      for (const fx of [0.16, 0.3]) {
        ctx.moveTo(sx + fx * sw, sy + 0.26 * sh);
        ctx.lineTo(sx + fx * sw, sy + 0.74 * sh);
      }
      return true;
    }
    case 'notchedRightArrow':
      polygon(g, [
        [0.3, 0.5],
        [0, 0.22],
        [0.45, 0.22],
        [0.45, 0],
        [1, 0.5],
        [0.45, 1],
        [0.45, 0.78],
        [0, 0.78],
      ]);
      return true;
    case 'rightArrowCallout':
      bandCallout(g, 'E');
      return true;
    case 'leftArrowCallout':
      bandCallout(g, 'W');
      return true;
    case 'upArrowCallout':
      bandCallout(g, 'N');
      return true;
    case 'downArrowCallout':
      bandCallout(g, 'S');
      return true;
    case 'leftRightArrowCallout':
      bandCallout(g, 'EW');
      return true;
    case 'upDownArrowCallout':
      crossArrow(g);
      return true;
    case 'quadArrowCallout':
      bandCallout(g, 'CROSS');
      return true;
    case 'circularArrow':
      ringArrow(g);
      return true;
    case 'chevron':
      chevronLike(g, 0.3);
      return true;
  }
  return false;
}
