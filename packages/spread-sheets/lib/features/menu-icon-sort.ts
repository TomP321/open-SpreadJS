import type { C2D } from './menu-icon-primitives.ts';
import { grad, fr, path } from './menu-icon-primitives.ts';

export function drawMenuSort(c: C2D, kind: string) {
  const desc = /desc/i.test(kind);
  // Trial: stacked serif letters (vertical gradients) with a light-to-dark grey
  // shaft and a small solid down head. The colour belongs to the LETTER, not to
  // the row: 'A' is always the blue gradient, 'Z' the amber one, and 'A' is
  // drawn a size larger than 'Z'.
  const blue = (y0: number, y1: number) =>
    grad(c, y0, y1, '#c9e6f5', '#74aede');
  const amber = (y0: number, y1: number) =>
    grad(c, y0, y1, '#f9c95f', '#e8923b');
  c.textBaseline = 'alphabetic';
  const draw = (letter: string, size: number, baseline: number) => {
    c.font = `700 ${size}px Georgia, serif`;
    c.fillStyle = (letter === 'A' ? blue : amber)(
      baseline - (size === 11 ? 7.6 : 6.2),
      baseline,
    );
    c.fillText(letter, 0.5, baseline);
  };
  if (desc) {
    draw('Z', 9, 7.5);
    draw('A', 11, 15.5);
  } else {
    draw('A', 11, 8.5);
    draw('Z', 9, 15.5);
  }
  // Shaft and head: the trial paints the shaft as one light-to-dark grey column
  // pair and finishes it with a solid down head that fades toward the tip.
  fr(c, 11, 1, 2, 4, '#c6c6c6');
  fr(c, 11, 5, 2, 3, '#bcbcbc');
  fr(c, 11, 8, 2, 4, '#a8a8a8');
  path(c, [9, 11.75, 15, 11.75, 12, 15.6], '#9c9c9c');
  return;
}
