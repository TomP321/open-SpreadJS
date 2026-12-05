import type { C2D } from './menu-icon-primitives.ts';
import { fr, ln } from './menu-icon-primitives.ts';

export function drawMenuListCheck(c: C2D, size: number) {
  const s = size / 18;
  c.scale(s, s);
  // 18x18 ring (#999, 1px at the outermost device rows/columns), fill #e5e6e6,
  // thin light-grey check.
  fr(c, 0, 0, 18, 18, '#e5e6e6');
  fr(c, 0, 0, 18, 1, '#999999');
  fr(c, 0, 17, 18, 1, '#999999');
  fr(c, 0, 0, 1, 18, '#999999');
  fr(c, 17, 0, 1, 18, '#999999');
  ln(c, '#b1b1b1', 1.5, 4.2, 6.8, 7.5, 11.2, 13, 5.3);
  return;
}

export function drawMenuFilter(c: C2D, size: number, dim: boolean) {
  const s = size / 18;
  c.scale(s, s);
  // Light grey funnel: full-width top band tapering to a narrow stem, slightly
  // darker core in the cone, crossed by a large X.
  c.fillStyle = dim ? '#c3c3c3' : '#c4c4c4';
  c.beginPath();
  c.moveTo(1, 1);
  c.lineTo(13.5, 1);
  c.lineTo(13.5, 2.5);
  c.lineTo(11, 4);
  c.lineTo(9.5, 6);
  c.lineTo(9.5, 15.5);
  c.lineTo(6.5, 15.5);
  c.lineTo(6.5, 6);
  c.lineTo(5, 4);
  c.lineTo(1, 2.5);
  c.closePath();
  c.fill();
  c.fillStyle = '#b9b9b9';
  c.beginPath();
  c.moveTo(4.5, 4);
  c.lineTo(10, 4);
  c.lineTo(8.6, 6);
  c.lineTo(6.4, 6);
  c.closePath();
  c.fill();
  // The X is always present as a bright #f5f6f6 halo stroke with a darker core arm on
  // top. Active columns paint the core red #dd5b44 (the halo then reads as notches cut
  // through the grey body where the arms cross it); an unfiltered column washes the core
  // out to the neutral light grey #d0d1d1 measured from the trial's dim ghost (visible
  // as faint edges on the white row background, near-invisible on the #c3c3c3 body,
  // while the halo keeps cutting the same bright notches). Measured at 2x (table popup
  // funnel box): no X 243 -> halo only 143 -> halo + grey core 69 px. A wider
  // #d2d3d3 3px outline under a bright core was tried and is worse (126).
  // Re-anchoring the arms to the trial's measured rotated core positions
  // ((8.4,8.1)->(14.9,15.9) and (14.7,9.7)->(8.2,16.9) in 1x) also measured worse
  // (active sheet funnel 178 -> 191): the trial's crisp 2x sprite AA never agrees with
  // our upscaled 1x strokes at those offsets, so the committed centred arms stay.
  ln(c, '#f5f6f6', 3.2, 8.4, 8.4, 15, 15);
  ln(c, '#f5f6f6', 3.2, 14.6, 8.4, 8.4, 16);
  if (dim) {
    ln(c, '#d0d1d1', 1.8, 8.4, 8.4, 15, 15);
    ln(c, '#d0d1d1', 1.8, 14.6, 8.4, 8.4, 16);
  } else {
    ln(c, '#dd5b44', 1.8, 8.4, 8.4, 15, 15);
    ln(c, '#dd5b44', 1.8, 14.6, 8.4, 8.4, 16);
  }
  return;
}

export function drawMenuCheck(c: C2D, kind: string) {
  if (/uncheck/i.test(kind)) {
    ln(c, '#72745c', 2.4, 4.1, 5.9, 10.4, 12.2);
    ln(c, '#72745c', 2.4, 10.4, 5.9, 4.1, 12.2);
  } else {
    ln(c, '#72745c', 2, 4, 7, 6.9, 11.6, 12.7, 5);
  }
  return;
}
