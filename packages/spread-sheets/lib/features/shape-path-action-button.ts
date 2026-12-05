import type { GeomCtx } from './shape-geometry-types.ts';
import { polygon, min, ellipse } from './shape-path-primitives.ts';

/**
 * Action buttons (TASK 60 item 3): the trial's gallery renders these as SOLID shapes -
 * the body filled in its stroke grey with the glyph punched out as a hole (even-odd).
 * Only Help (a boxed "?") and Return/Document (outlined bands) read as line drawings.
 * Every path is our own vector construction.
 */
export function actionButton(g: GeomCtx, glyph: string): void {
  const bar = (fx0: number, fy0: number, fx1: number, fy1: number): void =>
    polygon(g, [
      [fx0, fy0],
      [fx1, fy0],
      [fx1, fy1],
      [fx0, fy1],
    ]);
  const { ctx } = g;
  switch (glyph) {
    case 'home':
      polygon(g, [
        [0.5, 0],
        [1, 0.42],
        [0.8, 0.42],
        [0.8, 1],
        [0.62, 1],
        [0.62, 0.68],
        [0.38, 0.68],
        [0.38, 1],
        [0.2, 1],
        [0.2, 0.42],
        [0, 0.42],
      ]);
      bar(0.38, 0.68, 0.62, 1);
      break;
    case '?': {
      polygon(g, [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]);
      ctx.moveTo(g.x + 0.34 * g.w, g.y + 0.38 * g.h);
      ctx.arc(
        g.x + 0.5 * g.w,
        g.y + 0.38 * g.h,
        min(g.w, g.h) * 0.16,
        Math.PI,
        0,
        false,
      );
      ctx.lineTo(g.x + 0.5 * g.w, g.y + 0.62 * g.h);
      bar(0.44, 0.62, 0.56, 0.7);
      bar(0.44, 0.76, 0.56, 0.84);
      break;
    }
    case 'i':
      ellipse(g, 0.5, 0.5, 0.5, 0.5);
      bar(0.42, 0.18, 0.58, 0.34);
      bar(0.42, 0.42, 0.58, 0.82);
      break;
    case '<':
      polygon(g, [
        [0.98, 0.02],
        [0.98, 0.98],
        [0.02, 0.5],
      ]);
      break;
    case '>':
      polygon(g, [
        [0.02, 0.02],
        [0.02, 0.98],
        [0.98, 0.5],
      ]);
      break;
    case '|<':
      bar(0.02, 0, 0.16, 1);
      polygon(g, [
        [0.98, 0],
        [0.98, 1],
        [0.26, 0.5],
      ]);
      break;
    case '>|':
      bar(0.84, 0, 0.98, 1);
      polygon(g, [
        [0.02, 0],
        [0.02, 1],
        [0.74, 0.5],
      ]);
      break;
    case 'return':
      // Action Button Return: a U band whose right end rises into a barbed head pointing up.
      polygon(g, [
        [0.02, 0.06],
        [0.02, 0.92],
        [0.12, 1],
        [0.72, 1],
        [0.82, 0.92],
        [0.82, 0.4],
        [1, 0.4],
        [0.62, 0],
        [0.24, 0.4],
        [0.46, 0.4],
        [0.46, 0.84],
        [0.24, 0.84],
        [0.24, 0.06],
      ]);
      break;
    case 'doc':
      polygon(g, [
        [0, 0],
        [0.72, 0],
        [1, 0.28],
        [1, 1],
        [0, 1],
      ]);
      polygon(g, [
        [0.72, 0],
        [0.72, 0.28],
        [1, 0.28],
      ]);
      break;
    case 'sound': {
      // Action Button Sound: a solid cone with three straight rays of increasing height.
      polygon(g, [
        [0, 0.34],
        [0.3, 0.34],
        [0.5, 0.12],
        [0.5, 0.88],
        [0.3, 0.66],
        [0, 0.66],
      ]);
      bar(0.6, 0.36, 0.68, 0.64);
      bar(0.74, 0.16, 0.82, 0.84);
      bar(0.9, 0, 0.98, 1);
      break;
    }
    case 'film': {
      // Action Button Movie: a solid camera - body, lens cone to the right, viewfinder bump.
      polygon(g, [
        [0, 0.32],
        [0.62, 0.32],
        [0.62, 0.86],
        [0, 0.86],
      ]);
      polygon(g, [
        [0.62, 0.4],
        [0.98, 0.14],
        [0.98, 0.96],
        [0.62, 0.7],
      ]);
      polygon(g, [
        [0.1, 0.02],
        [0.4, 0.02],
        [0.4, 0.32],
        [0.1, 0.32],
      ]);
      break;
    }
    default:
      polygon(g, [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]);
      break;
  }
}
