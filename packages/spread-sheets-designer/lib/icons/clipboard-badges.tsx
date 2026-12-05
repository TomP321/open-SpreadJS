import React from 'react';
import { rect, P, hair, line, g, path, dot } from './primitives.tsx';

/** Grey 3x3 table with rules — reference grid spans CSS x12..22, y12..22 with rules at
    12/17/22 CSS → units box 16..29.3, inner rules at 22.7 and 29.3. */
export const noBorderGrid = (): React.ReactElement => (
  <>
    {rect(16, 16, 13.3, 13.3, P.white, 0, P.midGray)}
    {hair(
      'M22.7 16v13.3M29.3 16v13.3M16 22.7h13.3M16 29.3h13.3',
      P.midGray,
      1.1,
    )}
  </>
);
/** Blue width bar with end ticks over an outer-frame-only table — "keep column widths".
    TASK 67: the reference table also carries a center rule (two columns). */
export const columnWidthGlyph = (): React.ReactElement => (
  <>
    {rect(16, 20, 12.6, 9.3, P.white, 0, P.midGray)}
    {hair('M22.3 20v9.3', P.midGray, 1.1)}
    {line('M16 17.3h12.6M16 14.7v4.6M28.6 14.7v4.6', P.accentBlue, 1.5)}
  </>
);
/** Single Γ elbow with open-V heads at both free ends — transpose (reference: one horizontal
    arrow right + one vertical arrow down from a shared upper-left corner). Corner CSS (14,14),
    arms to CSS 22 (right) and 20.5 (down); head apexes CSS ~(23,14) and (14,22). */
export const transposeGlyph = (): React.ReactElement => (
  <>
    {g('M29.3 18.7H18.7V27.3', P.accentBlue, 2.2)}
    {g('M15.8 25.8 19 29.4 22.2 25.8', P.accentBlue, 2.2)}
    {g('M27.6 15.5 31 18.7 27.6 21.9', P.accentBlue, 2.2)}
  </>
);
/** The reference's chain: two horizontal rounded links overlapping along a down-right
 *  diagonal — Paste Link: link 1 CSS x10..19 / y15..19, link 2 CSS x14..23.5 / y18..23.5
 *  (×4/3 units); Linked Picture shifts the whole chain left (links at CSS 0..13). */
export const chainGlyph = (dx = 0): React.ReactElement => (
  <>
    <rect
      x={13.3 + dx}
      y={20}
      width={12}
      height={6.7}
      rx={3.35}
      fill="none"
      stroke={P.accentBlue}
      strokeWidth={1.9}
    />
    <rect
      x={18.7 + dx}
      y={24}
      width={12}
      height={6.7}
      rx={3.35}
      fill="none"
      stroke={P.accentBlue}
      strokeWidth={1.9}
    />
  </>
);
/** Small framed picture (blue mountains + red sun) — reference frame px x14..23, y15..23. */
export const linkedPicture = (): React.ReactElement => (
  <>
    {rect(18.7, 20, 12, 10.7, P.paleBlue, 0.5, P.gray)}
    {path('M19.5 30.2l2.6-3.7 2 2.4 1.8-2.1 3.4 3.4z', P.accentBlue)}
    {dot(26.9, 23, 1.2, P.accentRed)}
  </>
);

/** 3x3 solid key squares (calculator motif): 4-unit keys on a 6-unit pitch. */
export const keys3x3 = (
  x0: number,
  y0: number,
  step = 6,
  size = 4,
  fill = P.gray,
) => (
  <>
    {[0, 1, 2].flatMap((r) =>
      [0, 1, 2].map((c) => (
        <rect
          key={`${r}-${c}`}
          x={x0 + c * step}
          y={y0 + r * step}
          width={size}
          height={size}
          fill={fill}
        />
      )),
    )}
  </>
);
