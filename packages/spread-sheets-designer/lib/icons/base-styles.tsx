import React from 'react';
import { P, hair, line, g, rect } from './primitives.tsx';
import { table3, brush, brush45, gear2 } from './composites.tsx';

export const baseStylesIcons: Record<string, React.ReactNode> = {
  /* TASK 150 redraw (DPR2 pair; official box 23x21 px): grey 3x3 grid, centre column
     yellow/blue/yellow with a blue lower-left cell, and a white card with a dark "≠". */
  'ribbon-button-conditionalformat': (
    <>
      <rect
        x={2}
        y={3}
        width={24}
        height={24}
        fill={P.white}
        stroke="#808080"
        strokeWidth={1.5}
      />
      <rect x={10} y={3} width={8} height={8} fill={P.yellow} />
      <rect x={10} y={11} width={8} height={8} fill={P.blue} />
      <rect x={10} y={19} width={8} height={8} fill={P.yellow} />
      <rect x={2} y={19} width={8} height={8} fill={P.lightBlue} />
      {hair('M10 3v24M18 3v24M2 11h24M2 19h24', '#808080', 1.3)}
      <rect
        x={15.5}
        y={16.5}
        width={15}
        height={15}
        fill={P.white}
        stroke="#595959"
        strokeWidth={1.5}
      />
      {hair('M18.6 21h8.8M18.6 27h8.8', P.dark, 1.8)}
      {line('M25.8 18.8 20.4 29.4', P.dark, 1.8)}
    </>
  ),
  /* Format Table (TASK 150): pale 4x4 grid, solid mid-blue 2x2 centre block + one pale cell,
     and the big 45° brush (#8c8c8c rod, blue bristles). The live definition below (r4 re-measure)
     keeps the same art at full 30u size. */
  'ribbon-button-formattable': (
    <>
      {table3(
        [
          [0, 0, P.midBlue],
          [0, 1, P.paleBlue],
          [0, 2, P.paleBlue],
          [2, 1, P.paleBlue],
          [2, 2, P.paleBlue],
        ],
        P.blue,
        4,
        5,
        7.6,
      )}
      {brush(16, 15, P.blue)}
    </>
  ),
  /* Cell Styles (TASK 150 redraw, official 23x21 px): pale 4x4 grid, mid-blue 2x2 block at the
     top-left, one pale cell lower-right, big 45° brush over the centre. */
  'ribbon-button-cellstyles': (
    <>
      <rect
        x={1.5}
        y={1.5}
        width={29}
        height={29}
        fill={P.white}
        stroke="#767676"
        strokeWidth={1.4}
      />
      {hair(
        'M8.75 1.5V30.5M16 1.5V30.5M23.25 1.5V30.5M1.5 8.75H30.5M1.5 16H30.5M1.5 23.25H30.5',
        '#a6a6a6',
        1.1,
      )}
      <rect x={1.5} y={1.5} width={14.5} height={14.5} fill={P.midBlue} />
      <rect x={23.25} y={16} width={7.25} height={7.25} fill={P.paleBlue} />
      {hair(
        'M8.75 1.5v14.5M16 1.5v14.5M1.5 8.75h14.5M1.5 16h14.5',
        P.blue,
        1.2,
      )}
      {brush45(18, 15.5, 1.1)}
    </>
  ),
  /* Cell Templates (TASK 150 redraw, official 23x21 px): grey 3x3 grid with a blue merged top
     cell and a white overlay card carrying a dark check, grey rules and a blue bar. */
  'ribbon-button-namedcelltemplates': (
    <>
      <rect
        x={2}
        y={2.5}
        width={26}
        height={22}
        fill={P.white}
        stroke="#767676"
        strokeWidth={1.5}
      />
      {hair('M10.7 2.5v22M19.3 2.5v22M2 9.8h26M2 17.1h26', '#a6a6a6', 1.1)}
      <rect x={10.7} y={2.5} width={8.6} height={7.3} fill={P.midBlue} />
      <rect
        x={13.5}
        y={14.5}
        width={17.5}
        height={16}
        fill={P.white}
        stroke="#595959"
        strokeWidth={1.5}
      />
      {g('M16.4 22.4l2.6 2.6 4.2-4.8', P.dark, 2)}
      {hair('M16.4 27.8h8', '#9a9a9a', 1.5)}
      <rect x={26.2} y={17.6} width={3.2} height={9.4} fill={P.blue} />
    </>
  ),
  /* Cell Editors (TASK 150 redraw, official 23.5x21 px): grey window frame, light-blue screen,
     white footer strip, big blue gear at the lower-right corner. */
  'ribbon-button-celltype': (
    <>
      <rect
        x={2}
        y={3.5}
        width={26}
        height={20}
        fill={P.white}
        stroke="#6f6f6f"
        strokeWidth={1.6}
      />
      <rect x={4.8} y={6.4} width={20.4} height={12} fill={P.lightBlue} />
      <rect x={4.8} y={19.6} width={20.4} height={1.7} fill={P.paleBlue} />
      {gear2(23.5, 23.5, 6.8, P.blue)}
    </>
  ),
  'ribbon-button-celltype-large': (
    <>
      <rect
        x={2}
        y={3.5}
        width={26}
        height={20}
        fill={P.white}
        stroke="#6f6f6f"
        strokeWidth={1.6}
      />
      <rect x={4.8} y={6.4} width={20.4} height={12} fill={P.lightBlue} />
      <rect x={4.8} y={19.6} width={20.4} height={1.7} fill={P.paleBlue} />
      {gear2(23.5, 23.5, 6.8, P.blue)}
    </>
  ),
  // Cell Editors menu rows (TASK 55): blue monitor with a gear (Cell Type) or a dropdown list (Cell Dropdowns).
  'ribbon-button-celldropdowns': (
    <>
      {rect(4, 6, 24, 17, P.midBlue, 1.5, P.gray)}
      {rect(7, 9, 12, 3, P.white, 0.5)}
      {rect(7, 14, 12, 3, P.white, 0.5)}
      {g('M20 10.5l4 4 4-4', P.deepBlue, 2.2)}
      {g('M21.5 27h5', P.midBlue, 2.4)}
    </>
  ),
};
