import React from 'react';
import { hair, P, line, path, circle, rect } from './primitives.tsx';
import { mergeTable2, mergeArrow2 } from './composites.tsx';

export const baseAlignmentIcons: Record<string, React.ReactNode> = {
  /* TASK 67 item 2 — alignment family (DPR4 re-measure): the trial uses only blue #367fc9 rules,
     1 CSS px thick. Vertical group: 3 rules 4px apart — long (CSS x1..15) / short (CSS x3..13,
     centered) / long; the 9px block anchored at the box top (topalign y0.5/4.5/8.5), middle
     (y4.5/8.5/12.5) or bottom (y7.5/11.5/15.5). Horizontal group: 6 rules 3px apart at CSS y1.5,
     4.5, 7.5, 10.5, 13.5, 16.5 (long 14px / short 10px alternating); short rules are left- (x1..11),
     center- (x3..13) or right-aligned (x5..15). Unit coords = CSS x 2. */
  'ribbon-button-topalign': hair('M2 1h28M6 9h20M2 17h28', P.blue, 2),
  'ribbon-button-middlealign': hair('M2 9h28M6 17h20M2 25h28', P.blue, 2),
  'ribbon-button-bottomalign': hair('M2 15h28M6 23h20M2 31h28', P.blue, 2),
  'ribbon-button-leftalign': hair(
    'M2 1h28M2 7h20M2 13h28M2 19h20M2 25h28M2 31h20',
    P.blue,
    2,
  ),
  'ribbon-button-centeralign': hair(
    'M2 1h28M6 7h20M2 13h28M6 19h20M2 25h28M6 31h20',
    P.blue,
    2,
  ),
  'ribbon-button-rightalign': hair(
    'M2 1h28M10 7h20M2 13h28M10 19h20M2 25h28M10 31h20',
    P.blue,
    2,
  ),
  // Trial (TASK 150 redraw, DPR2 pair): italic blue "a" lower-left + "b" upper-right with a thick
  // orange 45° arrow from the lower-left corner to a solid triangle head in the upper-right corner
  // (measured official box 14x14 px; letters ~1.2px stroke #367fc9, arrow #fa7541).
  'ribbon-button-orientation': (
    <>
      {line('M9.5 27.5 20.5 15', P.orange, 3.4, 'butt')}
      <path d="M19.5 17.5L29.5 7.5v10Z" fill={P.orange} />
      <ellipse
        cx={6.6}
        cy={20.4}
        rx={4}
        ry={4.6}
        fill="none"
        stroke={P.blue}
        strokeWidth={2.3}
      />
      {line('M12 15.6 11.2 25', P.blue, 2.3)}
      {line('M15.6 1.4 14.2 8.8', P.blue, 2.3)}
      <ellipse
        cx={17.8}
        cy={6.4}
        rx={3.7}
        ry={4.1}
        fill="none"
        stroke={P.blue}
        strokeWidth={2.3}
      />
    </>
  ),
  /* TASK 63 item 8 — Indent bars (blue 1 px rules — full-width top/bottom, short rules on the
     right at CSS x9..15). TASK 67 re-measure: the solid orange arrow sits in the LEFT half of the
     glyph (CSS x1..8, head ~5 px tall, 1.7px shaft; increase points RIGHT at CSS x8, decrease
     points LEFT at CSS x1.5). */
  /* TASK 150 redraw: solid orange arrows with a clean 6px-wide head and ~1.7px shaft (the
     reference arrow reads crisp, not blobby) between blue text rules. */
  'ribbon-button-decreaseindent': (
    <>
      {hair('M2 1h28M18 11h12M18 21h12M2 31h28', P.blue, 2)}
      {path('M2 16 11 10.5v3.4H15.5v4.2H11v3.4Z', P.orange)}
    </>
  ),
  'ribbon-button-increaseindent': (
    <>
      {hair('M2 1h28M18 11h12M18 21h12M2 31h28', P.blue, 2)}
      {path('M16.5 16 7.5 10.5v3.4H3v4.2h4.5v3.4Z', P.orange)}
    </>
  ),
  // Trial (TASK 67 re-cut, DPR4): blue "ab" over "c" — round-bowl letters ~1.2px strokes (a at CSS
  // 2..7/3.5..8.5, b at 8.9..13.5/0.5..8.5, c at 2..7/10..16) + an orange elbow: short vertical
  // stub at CSS (12.5,10) into a big solid left-pointing head (apex CSS 8.5,13.3).
  'ribbon-button-wraptext': (
    <>
      {circle(8.6, 12.4, 4.2, 'none', P.blue, 2.4)}
      {line('M13 7v10', P.blue, 2.4)}
      {line('M17.8 1v16', P.blue, 2.4)}
      {circle(22.4, 12.6, 4.2, 'none', P.blue, 2.4)}
      <path
        d="M12.4 22.4A4.4 4.4 0 1 0 12.4 29"
        fill="none"
        stroke={P.blue}
        strokeWidth={2.4}
      />
      {rect(20.3, 13.5, 3, 6, P.orange, 0)}
      <path d="M14 22.5l9.3-4.5v9.2Z" fill={P.orange} />
    </>
  ),
  // Trial: blue-framed table (first header cell and one body cell filled) with an orange two-headed arrow.
  // Trial (TASK 55): blue grids for the Merge family; TASK 67 DPR4 re-measure: the merge glyphs are a
  // crisp 1px blue 3-row grid — full rules at CSS y1/5/12/16 (the middle row is double-height) with the
  // center vertical drawn only in the top and bottom rows (the middle row is the merged band) — and a
  // slim solid orange double-headed arrow across the middle band.
  'ribbon-button-mergecenter': (
    <>
      {mergeTable2()}
      {mergeArrow2()}
    </>
  ),
  'ribbon-control-dropdown-mergecenter': (
    <>
      {mergeTable2()}
      {mergeArrow2()}
    </>
  ),
  'ribbon-control-dropdown-mergeacross': (
    <>
      {mergeTable2()}
      {path('M26 16.5L18.5 11.8v3H5v3.4h13.5v3Z', P.orange)}
    </>
  ),
  'ribbon-control-dropdown-mergecells': (
    <>
      {mergeTable2()}
      {path('M3 11h26v12H3z', 'none', P.orange, 2.4)}
    </>
  ),
  'ribbon-control-dropdown-unmergecells': (
    <>
      {mergeTable2()}
      {path('M3 11h26v12H3z', 'none', P.orange, 2.4)}
      {hair('M10 11.5V22.5M20 11.5V22.5', P.orange, 2)}
    </>
  ),
};
