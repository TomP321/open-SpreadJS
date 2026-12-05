import type { GeomCtx } from './shape-geometry-types.ts';
import { lineCallout } from './shape-path-line-callout.ts';
import { arrowCallout } from './shape-path-callout.ts';

export function shapePathCallouts(g: GeomCtx, prst: string): boolean {
  switch (prst) {
    case 'rectangularCallout':
      arrowCallout(g, 'rect');
      return true;
    case 'roundedRectangularCallout':
      arrowCallout(g, 'round');
      return true;
    case 'ovalCallout':
      arrowCallout(g, 'oval');
      return true;
    case 'cloudCallout':
      arrowCallout(g, 'cloud');
      return true;
    case 'lineCallout1':
      lineCallout(g, 'straight', false, true);
      return true;
    case 'lineCallout2':
      lineCallout(g, 'bent', false, true);
      return true;
    case 'lineCallout3':
      lineCallout(g, 'zigzag', false, true);
      return true;
    case 'lineCallout4':
      lineCallout(g, 'drop', false, true);
      return true;
    case 'lineCallout2AccentBar':
      lineCallout(g, 'bent', true, false);
      return true;
    case 'lineCallout3AccentBar':
      lineCallout(g, 'zigzag', true, false);
      return true;
    case 'lineCallout4AccentBar':
      lineCallout(g, 'drop', true, false);
      return true;
    case 'lineCallout2NoBorder':
      lineCallout(g, 'bent', false, false);
      return true;
    case 'lineCallout3NoBorder':
      lineCallout(g, 'zigzag', false, false);
      return true;
    case 'lineCallout4NoBorder':
      lineCallout(g, 'drop', false, false);
      return true;
    case 'lineCallout2BorderandAccentBar':
      lineCallout(g, 'bent', true, true);
      return true;
    case 'lineCallout3BorderandAccentBar':
      lineCallout(g, 'zigzag', true, true);
      return true;
    case 'lineCallout4BorderandAccentBar':
      lineCallout(g, 'drop', true, true);
      return true;
  }
  return false;
}
