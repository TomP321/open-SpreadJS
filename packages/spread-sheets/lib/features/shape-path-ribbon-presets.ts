import type { GeomCtx } from './shape-geometry-types.ts';
import { ribbon, scroll } from './shape-path-ribbon.ts';
import { wave } from './shape-path-wave.ts';

export function shapePathRibbons(g: GeomCtx, prst: string): boolean {
  switch (prst) {
    case 'leftRightRibbon':
      ribbon(g, 0);
      return true;
    case 'upRibbon':
      ribbon(g, 1);
      return true;
    case 'downRibbon':
      ribbon(g, 2);
      return true;
    case 'curvedUpRibbon':
      ribbon(g, 3);
      return true;
    case 'curvedDownRibbon':
      ribbon(g, 4);
      return true;
    case 'verticalScroll':
      scroll(g, false);
      return true;
    case 'horizontalScroll':
      scroll(g, true);
      return true;
    case 'wave':
      wave(g, 1);
      return true;
    case 'doubleWave':
      wave(g, 2);
      return true;
  }
  return false;
}
