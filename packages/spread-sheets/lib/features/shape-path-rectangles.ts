import type { GeomCtx } from './shape-geometry-types.ts';
import { polygon, roundedRect, min } from './shape-path-primitives.ts';
import { roundedRectTop, roundedCorners } from './shape-path-corners.ts';
import { frame } from './shape-path-frame.ts';
import { foldedCorner } from './shape-path-folded-corner.ts';

export function shapePathRectangles(
  g: GeomCtx,
  prst: string,
  a: number,
): boolean {
  const { w, h } = g;
  switch (prst) {
    case 'rectangle':
    case 'none':
      polygon(g, [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]);
      return true;
    case 'roundedRectangle':
      roundedRect(g, a * 0.16);
      return true;
    case 'snip1Rectangle': {
      const c = min(w, h) * 0.25;
      polygon(g, [
        [0, c / h],
        [c / w, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]);
      return true;
    }
    case 'snip2SameRectangle': {
      const cx = w * 0.2,
        cy = h * 0.2;
      polygon(g, [
        [0, cy / h],
        [cx / w, 0],
        [1 - cx / w, 0],
        [1, cy / h],
        [1, 1],
        [0, 1],
      ]);
      return true;
    }
    case 'snip2DiagRectangle': {
      const cx = w * 0.2,
        cy = h * 0.2;
      polygon(g, [
        [cx / w, 0],
        [1, 0],
        [1, 1 - cy / h],
        [1 - cx / w, 1],
        [0, 1],
        [0, cy / h],
      ]);
      return true;
    }
    case 'snipRoundRectangle': {
      const cx = w * 0.22,
        cy = h * 0.22;
      polygon(g, [
        [0, cy / h],
        [cx / w, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]);
      return true;
    }
    case 'round1Rectangle':
      roundedRectTop(g, a * 0.18, 0);
      return true;
    case 'round2SameRectangle':
      roundedCorners(g, 0);
      return true;
    case 'round2DiagRectangle':
      roundedCorners(g, 1);
      return true;
    case 'hor-text-box':
    case 'textBox':
      polygon(g, [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]);
      return true;
    case 'frame':
      frame(g, 0.18, 4);
      return true;
    case 'halfFrame':
      frame(g, 0.18, 1);
      return true;
    case 'corner':
      polygon(g, [
        [0, 0],
        [0.4, 0],
        [0.4, 0.6],
        [1, 0.6],
        [1, 1],
        [0, 1],
      ]);
      return true;
    case 'diagonalStripe':
      polygon(g, [
        [0.65, 0],
        [1, 0.35],
        [0.35, 1],
        [0, 0.65],
      ]);
      return true;
    case 'foldedCorner':
      foldedCorner(g);
      return true;
  }
  return false;
}
