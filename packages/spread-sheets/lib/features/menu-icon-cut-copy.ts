import type { C2D } from './menu-icon-primitives.ts';
import { ln, ring, fr } from './menu-icon-primitives.ts';

export function drawMenuCut(c: C2D) {
  // Two steel blades crossing near (5.5,7): one from the upper-left tip to the
  // lower-right ring, one from the upper-centre tip down to the lower-left ring.
  ln(c, '#7e99c5', 1.3, 0.4, 2.2, 5.2, 6.6, 9.3, 9.8);
  ln(c, '#7e99c5', 1.3, 5.7, 0.3, 5.6, 5.6, 4.5, 11);
  ring(c, '#4b70b7', 1.3, 3.7, 13, 1.9);
  ring(c, '#4b70b7', 1.3, 10.5, 10.4, 1.9);
  return;
}

export function drawMenuCopy(c: C2D) {
  // Back sheet (pale, dark bottom edge) and front sheet with a folded
  // top-right corner; front border is lighter on top, dark navy at the bottom.
  fr(c, 0, 0, 7, 12, '#eef3fb');
  fr(c, 0, 0, 6, 1, '#b9c8e3');
  fr(c, 0, 4, 1, 8, '#8fa3c6');
  fr(c, 0, 6, 7, 1, '#8fa3c6'); // shared mid line (back sheet right side stays visible at x6)
  fr(c, 0, 11, 7, 1, '#2f435c');
  fr(c, 6, 0, 1, 12, '#5d7394');
  // front sheet body, leaving the fold corner out
  c.fillStyle = '#f5f8fd';
  c.beginPath();
  c.moveTo(6, 2);
  c.lineTo(12, 2);
  c.lineTo(15, 5);
  c.lineTo(15, 14);
  c.lineTo(6, 14);
  c.closePath();
  c.fill();
  fr(c, 6, 2, 6, 1, '#93b0ea'); // top border up to the fold
  c.fillStyle = '#c9d6ec';
  c.beginPath();
  c.moveTo(12, 2.5);
  c.lineTo(12, 5.5);
  c.lineTo(15, 5.5);
  c.closePath();
  c.fill();
  c.strokeStyle = '#5f7ba8';
  c.lineWidth = 1;
  c.beginPath();
  c.moveTo(12, 2.5);
  c.lineTo(14.5, 5);
  c.stroke(); // fold diagonal
  fr(c, 11, 5, 4, 1, '#7f9fdc'); // fold flap bottom
  fr(c, 11, 2, 1, 3, '#7f9fdc'); // fold flap left
  fr(c, 6, 2, 1, 12, '#6b92d3'); // left border
  fr(c, 14, 5, 1, 9, '#8593bd'); // right border
  fr(c, 6, 13, 9, 1, '#2f4f95'); // bottom border
  return;
}
