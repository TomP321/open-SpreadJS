import type { C2D } from './menu-icon-primitives.ts';
import { fr } from './menu-icon-primitives.ts';

export const BLUE = '#8cbdef'; // trial clipboard blue
const CLIP_GREY = '#717171';

/** Grey clip head shared by the 24px clipboard family (measured runs). */
export function clipHead24(c: C2D) {
  fr(c, 7, 0, 3, 1, CLIP_GREY);
  fr(c, 6, 1, 2, 1, CLIP_GREY);
  fr(c, 10, 1, 2, 1, CLIP_GREY);
  fr(c, 4, 2, 4, 1, CLIP_GREY);
  fr(c, 10, 2, 4, 1, CLIP_GREY);
  fr(c, 3, 3, 12, 2, CLIP_GREY);
}

/** Narrower clip head of the two "%"-combining variants (+2px layout). */
export function clipHead24Wide(c: C2D) {
  fr(c, 8, 0, 3, 1, CLIP_GREY);
  fr(c, 8, 1, 1, 1, CLIP_GREY);
  fr(c, 12, 1, 1, 1, CLIP_GREY);
  fr(c, 7, 2, 2, 1, CLIP_GREY);
  fr(c, 12, 2, 2, 1, CLIP_GREY);
  fr(c, 5, 3, 10, 2, CLIP_GREY);
}

/**
 * Clip head of the plain clipboard variants, row by row as the trial's bitmap
 * measures: dark knob, a lighter inner window, a white hole through the middle at
 * the second row, then the wide dark bar and a light grey lower edge.
 */
export function clipHead24Lite(c: C2D) {
  fr(c, 7.5, 0, 3, 1, CLIP_GREY);
  fr(c, 6, 1, 2, 1, CLIP_GREY);
  fr(c, 8, 1, 2, 1, '#dadada');
  fr(c, 10, 1, 2, 1, CLIP_GREY);
  fr(c, 4.5, 2, 2.5, 1, '#8c8c8c');
  fr(c, 6.5, 2, 1.5, 1, CLIP_GREY);
  fr(c, 10, 2, 1.5, 1, CLIP_GREY);
  fr(c, 11.5, 2, 2.5, 1, '#8c8c8c');
  fr(c, 3.5, 3, 11, 1, CLIP_GREY);
  fr(c, 3, 4, 11.5, 1, CLIP_GREY);
  fr(c, 3.5, 5, 11, 1, '#dbdbdb');
}

/**
 * Clipboard frame of the plain variants: a round-capped left bar that turns into
 * the bottom bar, plus the right bar segments the trial leaves visible.
 */
export function clipboardFrame(
  c: C2D,
  leftX: number,
  bottomEnd: number,
  rightX: number,
  rightSegs: number[][],
) {
  c.strokeStyle = BLUE;
  c.lineWidth = 2.5;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(leftX, 4.5);
  c.lineTo(leftX, 20.25);
  c.lineTo(bottomEnd, 20.25);
  c.stroke();
  for (const [y0, y1] of rightSegs) {
    c.beginPath();
    c.moveTo(rightX, y0);
    c.lineTo(rightX, y1);
    c.stroke();
  }
}
