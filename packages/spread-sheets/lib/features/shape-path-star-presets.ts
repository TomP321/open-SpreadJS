import type { GeomCtx } from './shape-geometry-types.ts';
import { star, fourPointStar } from './shape-path-star.ts';

export function shapePathStars(g: GeomCtx, prst: string): boolean {
  switch (prst) {
    case 'explosion1':
      star(g, 12, 0.52, 1, true);
      return true;
    case 'explosion2':
      star(g, 16, 0.6, 1, true);
      return true;
    case 'shape4pointStar':
      fourPointStar(g);
      return true;
    case 'shape5pointStar':
      star(g, 5, 0.4);
      return true;
    case 'star6Point':
      star(g, 6, 0.45);
      return true;
    case 'star7Point':
      star(g, 7, 0.45);
      return true;
    case 'shape8pointStar':
      star(g, 8, 0.45);
      return true;
    case 'star10Point':
      star(g, 10, 0.45);
      return true;
    case 'star12Point':
      star(g, 12, 0.45);
      return true;
    case 'shape16pointStar':
      star(g, 16, 0.5);
      return true;
    case 'shape24pointStar':
      star(g, 24, 0.55);
      return true;
    case 'shape32pointStar':
      star(g, 32, 0.6);
      return true;
  }
  return false;
}
