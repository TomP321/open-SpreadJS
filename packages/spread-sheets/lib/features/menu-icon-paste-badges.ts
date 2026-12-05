import type { C2D } from './menu-icon-primitives.ts';
import { path, ln, ring } from './menu-icon-primitives.ts';

/** '123' badge: dark grey digits sitting low enough to touch the icon's bottom edge. */
export function digits123(c: C2D, x: number) {
  c.fillStyle = '#6c6c6c';
  c.font = '9.5px Arial, sans-serif';
  c.fillText('123', x, 23.2);
}

/** Paint brush: thin grey handle to the upper right, a ferrule, blue bristles down left. */
export function paintBrush(c: C2D) {
  path(
    c,
    [10, 15.6, 14, 17.4, 12.8, 22.4, 6.4, 23.4, 4.2, 21, 6.2, 17.6],
    '#4a7cb0',
  );
  ln(c, '#b6b6b6', 2.4, 11.6, 17.2, 13.6, 15.4);
  const handle = c.createLinearGradient(13, 0, 20.2, 0);
  handle.addColorStop(0, '#6f6f6f');
  handle.addColorStop(1, '#a3a3a3');
  ln(c, handle, 1.7, 13, 16.6, 20.2, 7.8);
}

/** Percent badge of the wide variants: two small outline circles + diagonal slash. */
export function percentBadge(c: C2D) {
  ring(c, '#a3a3a3', 1, 7.5, 8.5, 1.8);
  ring(c, '#a3a3a3', 1, 12.5, 12.5, 1.8);
  ln(c, '#a3a3a3', 1, 6.8, 14.3, 13.2, 7.3);
}

/** Percent badge of the "Formatting" variant, placed as the measured runs sit. */
export function percentBadgeLite(c: C2D) {
  ring(c, '#a5a5a5', 1.2, 5.6, 9.3, 1.9);
  ring(c, '#a5a5a5', 1.2, 11, 13.6, 1.9);
  ln(c, '#a5a5a5', 1.3, 4.4, 15, 12.2, 7.4);
}

export function cursiveFx(
  c: C2D,
  fontSize: number,
  x: number,
  baseline: number,
  subSize: number,
  subX: number,
  color: string,
) {
  c.fillStyle = color;
  c.font = `italic ${fontSize}px Georgia, serif`;
  c.fillText('\u0192', x, baseline);
  c.font = `italic ${subSize}px Georgia, serif`;
  c.fillText('x', subX, baseline - 0.5);
}
