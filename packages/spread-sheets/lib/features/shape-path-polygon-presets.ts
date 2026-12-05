import type { GeomCtx } from './shape-geometry-types.ts';
import { ellipse, polygon } from './shape-path-primitives.ts';
import { regularPolygon, hexagonHorizontal } from './shape-path-polygons.ts';

export function shapePathPolygons(g: GeomCtx, prst: string): boolean {
  switch (prst) {
    case 'oval':
      ellipse(g);
      return true;
    case 'circle':
      ellipse(g, 0.5, 0.5, 0.5, 0.5);
      return true;
    case 'isoscelesTriangle':
      polygon(g, [
        [0.5, 0],
        [1, 1],
        [0, 1],
      ]);
      return true;
    case 'rightTriangle':
      polygon(g, [
        [0, 0],
        [0, 1],
        [1, 1],
      ]);
      return true;
    case 'parallelogram':
      polygon(g, [
        [0.25, 0],
        [1, 0],
        [0.75, 1],
        [0, 1],
      ]);
      return true;
    case 'trapezoid':
      polygon(g, [
        [0.25, 0],
        [0.75, 0],
        [1, 1],
        [0, 1],
      ]);
      return true;
    case 'nonIsoscelesTrapezoid':
      polygon(g, [
        [0.1, 0],
        [0.9, 0],
        [1, 1],
        [0, 1],
      ]);
      return true;
    case 'diamond':
      polygon(g, [
        [0.5, 0],
        [1, 0.5],
        [0.5, 1],
        [0, 0.5],
      ]);
      return true;
    case 'regularPentagon':
      regularPolygon(g, 5);
      return true;
    case 'pentagon':
      polygon(g, [
        [0, 0],
        [0.62, 0],
        [1, 0.5],
        [0.62, 1],
        [0, 1],
      ]);
      return true;
    case 'hexagon':
      hexagonHorizontal(g);
      return true;
    case 'heptagon':
      regularPolygon(g, 7);
      return true;
    case 'octagon':
      regularPolygon(g, 8, -Math.PI / 8);
      return true;
    case 'decagon':
      regularPolygon(g, 10);
      return true;
    case 'dodecagon':
      regularPolygon(g, 12);
      return true;
  }
  return false;
}
