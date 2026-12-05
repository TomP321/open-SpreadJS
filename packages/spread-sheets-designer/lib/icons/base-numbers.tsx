import React from 'react';
import { line, P, circle, rect } from './primitives.tsx';

export const baseNumbersIcons: Record<string, React.ReactNode> = {
  /* Number group (TASK 67 item 2, DPR4 re-measure): percent — big hollow blue % filling the box
     (slash CSS ~3..13 diagonal, hollow circles ~5px outer); comma — one solid blue comma: a round
     head (CSS blob x6..13.5 y2..8.5) with a tail curving down-left to a tip at CSS (5,15.5);
     decimals — two stacked rows of blue hollow digits with an orange arrow: increase = top row
     "arrow .0" (arrow CSS 2..8.5 y4, dot+0 at CSS 9..15 y2..7.5), bottom row ".00" (CSS 2..15
     y10..15.5); decrease = mirrored rows. Strokes ~1.4px, blue #367fc9, orange #fa7541. */
  /* TASK 150 redraw (DPR2 pair): % measured 14x14 px — big hollow circles (r~5.5u) and a full
     diagonal; comma measured 7x14 px — round head + tapered tail curving down-left. */
  'ribbon-button-percentstyle': (
    <>
      {line('M7 27.5 25 4.5', P.blue, 2.4, 'butt')}
      {circle(10, 10, 5.2, 'none', P.blue, 2.4)}
      {circle(22, 22, 5.2, 'none', P.blue, 2.4)}
    </>
  ),
  /* TASK 150: clean single-path comma (own geometry): round head with a tail sweeping down-left
     and tapering to a point at the lower-left corner of the measured 7x14 px box. */
  'ribbon-button-commastyle': (
    <>
      {/* TASK 150: round head + a closed-fill tail sweeping down-left and tapering to a point at
        the bottom (the two shapes overlap so the glyph reads as one comma; ~7x13 px box). */}
      {circle(17, 8, 5.4, P.blue)}
      {line('M14.6 10.8c1.2 6-.2 11.2-4 16', P.blue, 6, 'butt')}
      {line('M11.8 22.4c-.8 2.4-1.9 4.4-3.4 6.2', P.blue, 2.6, 'butt')}
    </>
  ),
  'ribbon-button-increasedecimal': (
    <>
      <path d="M1.5 8L10.5 2.5V6H15v4H10.5v3.5Z" fill={P.orange} />
      {rect(17.8, 9.6, 3.2, 3.2, P.blue, 0)}
      <ellipse
        cx={25.6}
        cy={7.8}
        rx={3.4}
        ry={4.6}
        fill="none"
        stroke={P.blue}
        strokeWidth={2.2}
      />
      {rect(3.4, 25.8, 3.2, 3.2, P.blue, 0)}
      <ellipse
        cx={12.4}
        cy={24}
        rx={3.4}
        ry={4.6}
        fill="none"
        stroke={P.blue}
        strokeWidth={2.2}
      />
      <ellipse
        cx={23.4}
        cy={24}
        rx={3.4}
        ry={4.6}
        fill="none"
        stroke={P.blue}
        strokeWidth={2.2}
      />
    </>
  ),
  'ribbon-button-decreasedecimal': (
    <>
      {rect(3.4, 7.6, 3.2, 3.2, P.blue, 0)}
      <ellipse
        cx={12.4}
        cy={5.8}
        rx={3.4}
        ry={4.6}
        fill="none"
        stroke={P.blue}
        strokeWidth={2.2}
      />
      <ellipse
        cx={23.4}
        cy={5.8}
        rx={3.4}
        ry={4.6}
        fill="none"
        stroke={P.blue}
        strokeWidth={2.2}
      />
      <path d="M14.5 24.5L5.5 19v3.5H1v4h4.5V30Z" fill={P.orange} />
      {rect(17.4, 25.8, 3.2, 3.2, P.blue, 0)}
      <ellipse
        cx={26.6}
        cy={24}
        rx={3.4}
        ry={4.6}
        fill="none"
        stroke={P.blue}
        strokeWidth={2.2}
      />
    </>
  ),
};
