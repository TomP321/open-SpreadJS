import React from 'react';
import { P, rect, g, circle, line, path } from './primitives.tsx';

/* --- Paste gallery clipboard (TASK 63 item 6; TASK 67 re-cut to the reference) ----------
   Re-measured at DPR4 on the live reference dropdown (24px glyph = 32 icon units, so
   reference CSS boxes are multiplied by 4/3):
   board   CSS x3..21, y2.2..21.5  -> units 4..28, 2.9..28.7 (solid #ffca00, no outline)
   clip    grey bar CSS 7..16.5 / y2..4.3, white clearance ring behind it, dark handle CSS 8.8..13.3 / y0..2
   The reference badge tiles have NO outlined sheet: the board simply shows white faces —
     middle face CSS 6..18, 5..15   -> units 8..24, 6.7..20
     lower face  CSS 6..23.5, 14.5..23.5 -> units 8..31.3, 19.3..31.3 (bleeds to the glyph box edges)
   pasteAll alone keeps a yellow interior plus a grey-outlined document sheet CSS 9.5..22, 8..23.5
   with a folded top-right corner. Badge boxes (measured): fx CSS 14..22.5 / 10..22.5;
   123 CSS 9..21.5 / 16..23.5; small % CSS 9.5..14.5 / 8.5..13; brush bristles CSS 9..16 / 18.5..23.75.
   Ink #606060, accents blue #3070c0 / red #f07030 (measured). Disabled tiles: measured faded
   board is exactly #ffca00 @50% over white, so opacity-dimming is correct — enabled art stays full strength. */
const INK = P.ink;
/** Yellow board + grey clip (TASK 67 reference geometry). */
export const pasteBoard = (): React.ReactElement => (
  <>
    <rect x={4} y={2.9} width={24} height={25.8} rx={2} fill={P.yellow} />
    {rect(7.6, 1.7, 15.8, 5.2, P.white, 1.4)}
    {rect(9.3, 2.7, 12.7, 3, P.gray, 1)}
    {rect(11.5, 0, 5.8, 2.7, P.gray, 0.8)}
  </>
);
/** The reference's unbordered white board faces: middle block + lower sheet. */
export const pasteFace = (): React.ReactElement => (
  <>
    {rect(8, 6.7, 16, 13.3, P.white, 0)}
    {rect(8, 19.3, 23.3, 12, P.white, 0)}
  </>
);
/** pasteAll document: grey-outlined white sheet, folded top-right corner. CSS 9.5..22 / 8..23.5. */
export const pasteDocument = (): React.ReactElement => (
  <>
    <path
      d="M12.7 31.3V10.7h12l4.6 4.6v16z"
      fill={P.white}
      stroke={P.gray}
      strokeWidth={1.7}
      strokeLinejoin="round"
    />
    <path
      d="M24.7 10.7v4.6h4.6"
      fill={P.paleGray}
      stroke={P.gray}
      strokeWidth={1.3}
      strokeLinejoin="round"
    />
  </>
);
/** Serif-italic "f" (right shoulder hook, slanted stem, crossbar, bottom tail) + "x" beside it.
    Reference glyph box CSS 14..22.5 / 10..22.5 -> units 18.7..30 / 13.3..30. */
export const fxGlyph = (): React.ReactElement => (
  <>
    {g(
      'M27.4 14.6C26.2 11.8 23 12 21.5 15.2L19.4 25.6c-.5 2.2-1 3.4-2.3 4.4',
      INK,
      2,
    )}
    {g('M15.6 19h7.6', INK, 2)}
    {g('M23.8 20.4 28.8 26M28.8 20.4 23.8 26', INK, 2)}
  </>
);
/** Percent sign: two open circles + slash. Local box 15; tiles call it small (k~0.42). */
export const percentGlyph = (
  x: number,
  y: number,
  k = 1,
  sw = 4.4,
): React.ReactElement => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    {circle(3.4, 3.4, 2.9, P.white, INK, sw)}
    {circle(11.6, 11.6, 2.9, P.white, INK, sw)}
    {line('M1.2 13.8 13.8 1.2', INK, sw)}
  </g>
);
/** "123" (values): condensed stroke digits, local box 22x10. Reference (24px glyph):
    full-size 123 spans CSS 9..21.5 / 16..23.5 -> units 12..28.7 / 21.3..31.3 (k 0.85);
    the small variant in the brush composites is CSS 8..16.5 / 6..11.5 → kx 0.58 ky 0.74. */
export const digits123 = (
  x: number,
  y: number,
  kx = 1,
  ky = kx,
): React.ReactElement => (
  <g
    transform={`translate(${x} ${y}) scale(${kx} ${ky})`}
    fill="none"
    stroke={INK}
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M4.8 2.6 7.4 0.2V10" />
    <path d="M10 2.4a2.7 2.5 0 1 1 5 1.3L10 10h5.3" />
    <path d="M17.7 1h4.1M18 1c2.5 0 4 1 4 2.5 0 1.3-.9 2.2-2.4 2.4 1.6.2 2.6 1.1 2.6 2.6 0 1.7-1.6 2.7-4.2 2.7" />
  </g>
);
/** Paintbrush at 45°: grey handle upper right, pale ferrule, blue bristle fan spreading
    to the lower left. Reference bristles CSS 9..16 / 18.5..23.75 -> units 12..21.3 / 24.7..31.7. */
export const pasteBrush = (x: number, y: number, k = 1): React.ReactElement => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    {line('M15.6 0.9 9 7.5', P.lightGray, 3)}
    {path('M7.4 6.4l3.1 3.1-2.2 2.2-3.1-3.1z', P.paleGray, P.midGray, 0.9)}
    {path('M1.6 9.1l5.9 3.6-3 3-2.5-1.4-1.9-2.3z', P.accentBlue)}
  </g>
);
