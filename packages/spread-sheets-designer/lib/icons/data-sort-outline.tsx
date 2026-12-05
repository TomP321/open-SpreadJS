import React from 'react';
import {
  outlineTable69,
  T69,
  groupArms69,
  diamondBox69,
  l69,
  GEARBLUE,
} from './tab-pieces.tsx';
import { g, GL } from './primitives.tsx';

export function registerDataSortOutline(
  icons: Record<string, React.ReactNode>,
): void {
  /* --- Data tab -------------------------------------------------------------------------- */
  icons['ribbon-button-innerGroup'] = (
    <>
      {outlineTable69([T69.blue, T69.blue, T69.blue], [4.8, 14.7, 24.6])}
      {groupArms69()}
      {diamondBox69(1.5, 10.5)}
    </>
  );
  icons['ribbon-button-innerUngroup'] = (
    <>
      {outlineTable69(
        [T69.blue, T69.blue, T69.blue],
        [4.8, 14.8, 24.8],
        [11, 21],
      )}
      {groupArms69()}
      <rect
        x={2}
        y={12}
        width={11.5}
        height={12}
        fill={T69.white}
        stroke="#e65249"
        strokeWidth={1.9}
      />
      {l69('M12.1 13.9L4.1 21.9', '#e65249', 2.1)}
    </>
  );
  icons['ribbon-button-subtotal'] = (
    <>
      {outlineTable69(
        [T69.blue, T69.blue, '#fa7541'],
        [4.9, 14.9, 25.2],
        [11, 21],
      )}
      {diamondBox69(2, 3)}
      {diamondBox69(2, 18.5, false)}
    </>
  );
  /* customSort (24px, measured): solid blue header band #367fc9 2.6..29.4 × 1.7..6.8 (no outline),
     thin #666 frame 1u below the band: sides x2.83/x28.83 y6.8..27.2, bottom y27.2, shared vertical
     at x15.83; four sans letters ~6.4u tall: left cell Z(orange #fa7541) top / A(blue) bottom,
     right cell A(blue) top / Z(orange) bottom; strokes ~2u, no arrows. */
  icons['ribbon-button-sort'] = (
    <>
      <rect x={2.6} y={1.7} width={26.8} height={5.1} fill={GEARBLUE} />
      {l69('M2.83 6.8V27.2H28.83V6.8M15.83 6.8V27.2', T69.ink, 1)}
      <g fill="none" strokeLinecap="butt" strokeLinejoin="miter">
        <g transform="translate(6.13 4.9) scale(0.4)">
          {g(GL.Z, '#fa7541', 5)}
        </g>
        <g transform="translate(7.13 13.3) scale(0.4)">
          {g(GL.A, GEARBLUE, 5)}
        </g>
        <g transform="translate(20.13 5.3) scale(0.4)">
          {g(GL.A, GEARBLUE, 5)}
        </g>
        <g transform="translate(19.13 12.9) scale(0.4)">
          {g(GL.Z, '#fa7541', 5)}
        </g>
      </g>
    </>
  );
  icons['ribbon-button-sortAZ'] = (
    <>
      <g fill="none" strokeLinecap="butt" strokeLinejoin="miter">
        <g transform="translate(1 -6) scale(0.9)">{g(GL.A, GEARBLUE, 2.4)}</g>
        <g transform="translate(1 6.8) scale(0.9)">{g(GL.Z, '#fa7541', 2.4)}</g>
      </g>
      {l69('M24 2V21', '#666666', 4.2)}
      <path d="M19.5 19.5L24 29 28.5 19.5Z" fill="#666666" />
    </>
  );
  icons['ribbon-button-sortZA'] = (
    <>
      {/* TASK 150: the trial shows Z (orange) ABOVE A (blue) for Z-to-A — our rows were swapped. */}
      <g fill="none" strokeLinecap="butt" strokeLinejoin="miter">
        <g transform="translate(1 -6) scale(0.9)">{g(GL.Z, '#fa7541', 2.4)}</g>
        <g transform="translate(1 6.8) scale(0.9)">{g(GL.A, GEARBLUE, 2.4)}</g>
      </g>
      {l69('M24 2V21', '#666666', 4.2)}
      <path d="M19.5 19.5L24 29 28.5 19.5Z" fill="#666666" />
    </>
  );
  icons['ribbon-button-filter'] = (
    <path d="M4 6H28L18 19V27L14 29V19Z" fill={T69.blue} />
  );
  icons['ribbon-button-clearfilter'] = (
    <>
      <path d="M3.5 5.5H28.5L17.5 18V24.5L13.5 27V18Z" fill={T69.blue} />
      {l69('M18.5 19L29.5 30M29.5 19L18.5 30', '#fa7541', 3.4)}
    </>
  );
  icons['ribbon-button-reapplyfilter'] = (
    <>
      <path d="M3.5 5.5H28.5L17.5 18V24.5L13.5 27V18Z" fill="#7f9fc6" />
      {l69('M28 22.5a4.6 4.6 0 1 1-1.7-3.5', T69.orange, 1.9)}
      <path d="M24.4 17.2l4.3 1-1.6 4z" fill={T69.orange} />
    </>
  );
  /* textToColumn (24px, cmap + pair r4): 3 dark text rules top-left (y6/11/15, lengths 12/16/8);
     a thin blue loop arrow sweeping left/below/right ending in an open down-right V head;
     three outlined cells stacked at the right (x21..30), each with a mid-blue dash. */
  icons['ribbon-button-textToColumn'] = (
    <>
      {l69('M2.7 5.5H15M2.7 10.7H18.5M2.7 15H10.5', T69.ink, 2)}
      <path
        d="M14 17.5C6.5 16.5 3 20 3.5 24C4 27.5 8.5 29 13.5 28.4"
        fill="none"
        stroke={GEARBLUE}
        strokeWidth={1.4}
        strokeLinecap="butt"
      />
      <path
        d="M10.8 24.6L14.2 29.2L17 23.6"
        fill="none"
        stroke={GEARBLUE}
        strokeWidth={1.4}
        strokeLinejoin="miter"
      />
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={21.3}
          y={2.5 + i * 9.7}
          width={8.8}
          height={8}
          fill={T69.white}
          stroke={T69.ink}
          strokeWidth={1.3}
        />
      ))}
      {[0, 1, 2].map((i) => (
        <rect
          key={`d${i}`}
          x={23.3}
          y={5.5 + i * 9.7}
          width={4.8}
          height={1.6}
          fill={GEARBLUE}
        />
      ))}
    </>
  );
}
