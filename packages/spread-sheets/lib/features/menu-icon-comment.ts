import type { C2D } from './menu-icon-primitives.ts';
import { ln, fr } from './menu-icon-primitives.ts';

export function drawMenuComment(c: C2D, kind: string) {
  if (/threaded/i.test(kind)) {
    // Thin grey speech outline open at its top-left, small tail at the bottom,
    // and a 1px green plus crossing the gap.
    ln(c, '#676767', 1, 5.5, 2.5, 13.5, 2.5, 13.5, 11.5, 1.5, 11.5, 1.5, 6);
    ln(c, '#676767', 1, 3, 12, 3, 14.8);
    fr(c, 4, 11.5, 1, 2, '#8b8b8b');
    fr(c, 3, 1, 1, 7, '#45ba6f');
    fr(c, 0, 4, 7, 1, '#45ba6f');
    return;
  }
  // Sticky note: pale body, olive borders (light top/left, dark right/bottom),
  // darker folded corner at the bottom-right and an 8-ray starburst
  // (orange cardinal rays, yellow diagonals, bright core).
  fr(c, 1, 2, 14, 12, '#faf4b5');
  fr(c, 6, 2, 9, 1, '#b2a872');
  fr(c, 1, 5, 1, 8, '#cfc583');
  fr(c, 14, 3, 2, 10, '#5f5633');
  fr(c, 6, 13, 10, 1, '#5f5633');
  fr(c, 1, 11, 1, 2, '#b2a872');
  fr(c, 1, 12, 6, 1, '#b2a872');
  c.fillStyle = '#e9d155';
  c.beginPath();
  c.moveTo(7.5, 13);
  c.lineTo(14, 10);
  c.lineTo(14, 13);
  c.closePath();
  c.fill();
  c.fillStyle = '#f3e791';
  c.beginPath();
  c.moveTo(8.4, 12.4);
  c.lineTo(13.2, 10.2);
  c.lineTo(13.2, 12.4);
  c.closePath();
  c.fill();
  ln(c, '#5f5633', 1, 7.9, 13, 14, 10.2);
  // starburst: 1px rays in 8 directions with a bright cross core
  c.fillStyle = '#ffd81e';
  for (const [x, y] of [
    [0, 0],
    [1, 1],
    [2, 2],
    [6, 0],
    [5, 1],
    [4, 2],
    [0, 6],
    [1, 5],
    [2, 4],
    [6, 6],
    [5, 5],
    [4, 4],
  ])
    c.fillRect(x, y, 1, 1);
  c.fillStyle = '#f7941d';
  fr(c, 3, 0, 1, 2, '#f7941d');
  fr(c, 3, 5, 1, 2, '#f7941d');
  fr(c, 0, 3, 2, 1, '#f7941d');
  fr(c, 5, 3, 2, 1, '#f7941d');
  c.fillStyle = '#ffdd33';
  c.fillRect(3, 2, 1, 1);
  c.fillRect(2, 3, 3, 1);
  c.fillRect(3, 4, 1, 1);
  return;
}
