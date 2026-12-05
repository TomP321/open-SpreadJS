import type { GeomCtx } from './shape-geometry-types.ts';
import { stadium } from './shape-path-document.ts';
import {
  wedge,
  cornerWedge,
  arcChord,
  tearDrop,
} from './shape-path-sectors.ts';
import { plaque } from './shape-path-frame.ts';
import { cylinder, cube, bevel } from './shape-path-solids.ts';
import { donut, noSymbol, blockArc } from './shape-path-rings.ts';
import { arcStroke } from './shape-path-brackets.ts';

export function shapePathRounded(g: GeomCtx, prst: string): boolean {
  switch (prst) {
    case 'pie':
      wedge(g, 0, 1.5 * Math.PI);
      return true;
    case 'pieWedge':
      cornerWedge(g);
      return true;
    case 'chord':
      arcChord(g);
      return true;
    case 'tear':
      tearDrop(g);
      return true;
    case 'plaque':
      plaque(g);
      return true;
    case 'can':
      cylinder(g);
      return true;
    case 'cube':
      cube(g);
      return true;
    case 'bevel':
      bevel(g);
      return true;
    case 'donut':
      donut(g);
      return true;
    case 'noSymbol':
      noSymbol(g);
      return true;
    case 'blockArc':
      blockArc(g);
      return true;
    case 'arc':
      arcStroke(g);
      return true;
    case 'balloon':
      stadium(g);
      return true;
  }
  return false;
}
