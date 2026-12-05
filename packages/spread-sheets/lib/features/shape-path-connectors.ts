import type { GeomCtx } from './shape-geometry-types.ts';
import { polygon } from './shape-path-primitives.ts';

export function shapePathConnectors(g: GeomCtx, prst: string): boolean {
  const { ctx, x, y, w, h } = g;
  switch (prst) {
    case 'line':
    case 'lineInverse':
    case 'noHeadStraight':
    case 'endArrowHeadStraight':
    case 'beginEndArrowHeadStraight':
      polygon(
        g,
        [
          [0, 0],
          [1, 1],
        ],
        false,
      );
      return true;
    case 'Elbow':
    case 'bentConnector3':
    case 'endArrowHeadElbow':
    case 'beginEndArrowHeadElbow':
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w, y + h);
      return true;
    case 'Curved':
    case 'curvedConnector3':
    case 'endArrowHeadCurved':
    case 'beginEndArrowHeadCurved':
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + w * 0.5, y, x + w, y + h * 0.5, x + w, y + h);
      return true;
  }
  return false;
}
