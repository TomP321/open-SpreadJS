import type { GeomCtx } from './shape-geometry-types.ts';
import { polygon } from './shape-path-primitives.ts';
import { cloud } from './shape-path-callout.ts';
import { heart, gear } from './shape-path-symbols.ts';
import { plus } from './shape-path-frame.ts';
import { cornerTabs } from './shape-path-folded-corner.ts';
import { smiley, sun, moon } from './shape-path-celestial.ts';
import { bracket, brace } from './shape-path-brackets.ts';
import { chartSpokes, crossMark, divide } from './shape-path-math.ts';

export function shapePathSymbols(g: GeomCtx, prst: string): boolean {
  switch (prst) {
    case 'cross':
      plus(g, 0.33);
      return true;
    case 'smileyFace':
      smiley(g);
      return true;
    case 'heart':
      heart(g);
      return true;
    case 'lightningBolt':
      polygon(g, [
        [0.571, 0],
        [0, 0.55],
        [0.429, 0.55],
        [0.214, 1],
        [1, 0.4],
        [0.5, 0.4],
        [0.857, 0],
      ]);
      return true;
    case 'sun':
      sun(g);
      return true;
    case 'moon':
      moon(g);
      return true;
    case 'cloud':
      cloud(g);
      return true;
    case 'doubleBracket':
      bracket(g, 2);
      return true;
    case 'doubleBrace':
      brace(g, 2);
      return true;
    case 'leftBracket':
      bracket(g, 1);
      return true;
    case 'rightBracket':
      bracket(g, -1);
      return true;
    case 'leftBrace':
      brace(g, 1);
      return true;
    case 'rightBrace':
      brace(g, -1);
      return true;
    case 'chartStar':
      chartSpokes(g, 3);
      return true;
    case 'chartPlus':
      chartSpokes(g, 1);
      return true;
    case 'chartX':
      chartSpokes(g, 2);
      return true;
    case 'gear6':
      gear(g, 6);
      return true;
    case 'gear9':
      gear(g, 9);
      return true;
    case 'funnel': {
      // The trial's funnel reads as a "map pin": sides curving down to a point at the bottom,
      // a bulging elliptical rim on top, and an ellipse inside the rim opening.
      const { ctx, x, y, w, h } = g;
      ctx.moveTo(x, y + 0.3 * h);
      ctx.quadraticCurveTo(x - 0.06 * w, y + 0.72 * h, x + 0.5 * w, y + h);
      ctx.quadraticCurveTo(x + 1.06 * w, y + 0.72 * h, x + w, y + 0.3 * h);
      ctx.ellipse(
        x + 0.5 * w,
        y + 0.3 * h,
        0.5 * w,
        0.28 * h,
        0,
        0,
        Math.PI,
        true,
      );
      ctx.closePath();
      ctx.moveTo(x + 0.78 * w, y + 0.34 * h);
      ctx.ellipse(
        x + 0.5 * w,
        y + 0.34 * h,
        0.28 * w,
        0.15 * h,
        0,
        0,
        2 * Math.PI,
      );
      return true;
    }
    case 'cornerTabs':
      cornerTabs(g, 0);
      return true;
    case 'squareTabs':
      cornerTabs(g, 1);
      return true;
    case 'plaqueTabs':
      polygon(g, [
        [0.3, 0],
        [1, 0],
        [1, 0.7],
        [0.7, 0.7],
        [0.7, 1],
        [0, 1],
        [0, 0.3],
      ]);
      return true;
    case 'mathPlus':
      plus(g, 0.33);
      return true;
    case 'mathMinus':
      polygon(g, [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]);
      return true;
    case 'mathMultiply':
      crossMark(g);
      return true;
    case 'mathDivide':
      divide(g);
      return true;
    case 'mathEqual':
      polygon(g, [
        [0, 0],
        [1, 0],
        [1, 0.3],
        [0, 0.3],
      ]);
      polygon(g, [
        [0, 0.7],
        [1, 0.7],
        [1, 1],
        [0, 1],
      ]);
      return true;
    case 'mathNotEqual':
      polygon(g, [
        [0, 0],
        [1, 0],
        [1, 0.3],
        [0, 0.3],
      ]);
      polygon(g, [
        [0, 0.7],
        [1, 0.7],
        [1, 1],
        [0, 1],
      ]);
      polygon(g, [
        [0.68, 0],
        [0.82, 0],
        [0.32, 1],
        [0.18, 1],
      ]);
      return true;
  }
  return false;
}
