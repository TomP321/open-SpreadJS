import type { C2D } from './menu-icon-primitives.ts';
import { fr } from './menu-icon-primitives.ts';

/** 16px "Paste Options:" header icon: amber clipboard + blue-edged white sheet. */
export function drawPasteBadge16(c: C2D) {
  // clipboard body x0..6 y3..13 with lighter inner stripe and darker left edge
  fr(c, 0, 3, 6, 11, '#f6c30a');
  fr(c, 0, 3, 1, 11, '#ef9d28');
  fr(c, 1, 3, 1, 10, '#ffd94f');
  fr(c, 0, 13, 6, 1, '#f6c30a');
  // clip: dark bar + light handle
  fr(c, 3, 3, 6, 1, '#263447');
  fr(c, 4, 1, 4, 2, '#d0d5df');
  fr(c, 4, 0, 4, 1, '#525c6d');
  fr(c, 3, 1, 1, 2, '#4d586a');
  fr(c, 8, 1, 1, 2, '#4d586a');
  // white sheet x6..15 y5..15 with folded top-right corner
  c.fillStyle = '#f7f9fd';
  c.beginPath();
  c.moveTo(6.5, 5.5);
  c.lineTo(6.5, 14.5);
  c.lineTo(14.5, 14.5);
  c.lineTo(14.5, 8);
  c.lineTo(12, 5.5);
  c.closePath();
  c.fill();
  fr(c, 6, 5, 7, 1, '#5e83c4'); // top border to the fold
  fr(c, 6, 5, 1, 11, '#5e83c4');
  fr(c, 6, 15, 10, 1, '#5e83c4');
  fr(c, 14, 8, 1, 7, '#5e83c4');
  c.fillStyle = '#c9d7ee';
  c.beginPath();
  c.moveTo(12, 5.5);
  c.lineTo(12, 8);
  c.lineTo(14.5, 8);
  c.closePath();
  c.fill();
  c.strokeStyle = '#5e83c4';
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(12, 5.5);
  c.lineTo(14.5, 8);
  c.stroke();
}
