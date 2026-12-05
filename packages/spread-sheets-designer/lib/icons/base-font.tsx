import React from 'react';
import { g, P, path, line, hair, rect } from './primitives.tsx';
import { bGrid, bEdge } from './border-pieces.tsx';

export const baseFontIcons: Record<string, React.ReactNode> = {
  // Trial (TASK 150 re-measure): blue "A" filling the box (legs y29, apex y4.5, ~1.6px stroke)
  // with a small solid grey #666 triangle at the upper right: incfs ▲ apex CSS (13.4,2.25) base y4.75,
  // decfs A smaller (legs CSS 2.5/10.5 at y13.5) and ▼ apex CSS (11.4,4.75) base y2.
  'ribbon-button-increaseFontSize': (
    <>
      {g('M2 29 12.5 4.5 23 29M5.6 18.5H19.4', P.blue, 3.4)}
      {path('M26.8 4.5 31 9.5H22.5Z', P.gray)}
    </>
  ),
  'ribbon-button-decreaseFontSize': (
    <>
      {g('M3.5 27 12.5 7 21.5 27M6.8 19.5H18.2', P.blue, 3.4)}
      {path('M18.5 4H27L22.8 9.5Z', P.gray)}
    </>
  ),
  'ribbon-button-bold': (
    <g transform="translate(-4.6 -3) scale(1.1)">
      <path
        d="M8 4h10c6 0 9 3 9 7 0 3-2 5-4 6 4 1 5 3 5 6 0 4-4 6-10 6H8zm5 5v6h5c3 0 4-1 4-3s-1-3-4-3zm0 11v5h6c3 0 4-1 4-2.5S22 20 19 20z"
        fill={P.blue}
        fillRule="evenodd"
      />
    </g>
  ),
  'ribbon-button-italic': (
    <>{path('M13 4h12l-1 4h-4l-6 16h4l-1 4H5l1-4h4l6-16h-4z', P.blue)}</>
  ),
  'ribbon-button-underline': (
    <>
      {line('M9 4v12a7 7 0 0 0 14 0V4', P.blue, 3)}
      {line('M7 27h18', P.blue, 3)}
    </>
  ),
  /* TASK 150 redraw: the reference glyph is a "D"-shaped stem (measured 8px wide × 14 tall)
     above two crisp ~1px bars 2px apart, all accent blue. */
  'ribbon-button-double-underline': (
    <>
      {g(
        'M10 3.5V21.5M10 3.5C17.5 3.5 23 7 23 12.5S17.5 21.5 10 21.5',
        P.blue,
        2.4,
      )}
      {hair('M8 25.5H25M8 29.5H25', P.blue, 2)}
    </>
  ),
  /* Borders dropdown (TASK 63 item 7; TASK 67 vertical re-tune): dashed-grid glyphs, solid blue
     marks the edge(s) the command applies. All rows carry the -2u render compensation (see the
     helper note); "All Border" is the trial's full blue 3x3 grid (four horizontal + vertical
     1px rules, crisp rows [2,15)). */
  'ribbon-control-dropdown-bottomborder': (
    <>
      {bGrid([27])}
      {bEdge('M4 27h26')}
    </>
  ),
  'ribbon-control-dropdown-topborder': (
    <>
      {bGrid([3])}
      {bEdge('M4 3h26')}
    </>
  ),
  'ribbon-control-dropdown-leftborder': (
    <>
      {bGrid([], [5])}
      {bEdge('M5 2v26')}
    </>
  ),
  'ribbon-control-dropdown-rightborder': (
    <>
      {bGrid([], [29])}
      {bEdge('M29 2v26')}
    </>
  ),
  'ribbon-control-dropdown-noborder': bGrid(),
  'ribbon-control-dropdown-allborder': bEdge(
    'M4 3h26M4 15h26M4 27h26M5 2v26M17 2v26M29 2v26',
  ),
  'ribbon-control-dropdown-outsideborder': (
    <>
      {bGrid([3, 27], [5, 29])}
      {bEdge('M4 3h26M4 27h26M5 2v26M29 2v26')}
    </>
  ),
  'ribbon-control-dropdown-thickboxborder': (
    <>
      {bGrid([3, 27], [5, 29])}
      {bEdge('M4 4h26M4 26h26M6 2v26M28 2v26', 4)}
    </>
  ),
  'ribbon-control-dropdown-bottomdoubleborder': (
    <>
      {bGrid([27])}
      {bEdge('M4 23h26M4 27h26')}
    </>
  ),
  'ribbon-control-dropdown-thickbottomborder': (
    <>
      {bGrid([27])}
      {bEdge('M4 26h26', 4)}
    </>
  ),
  'ribbon-control-dropdown-topbottomborder': (
    <>
      {bGrid([3, 27])}
      {bEdge('M4 3h26M4 27h26')}
    </>
  ),
  'ribbon-control-dropdown-topthickbottomborder': (
    <>
      {bGrid([3, 27])}
      {bEdge('M4 3h26')}
      {bEdge('M4 26h26', 4)}
    </>
  ),
  'ribbon-control-dropdown-topdoublebottomborder': (
    <>
      {bGrid([3, 27])}
      {bEdge('M4 3h26M4 23h26M4 27h26')}
    </>
  ),
  'ribbon-control-dropdown-moreborder': (
    <>
      {bEdge('M4 3h26M4 27h26M5 2v26M29 2v26')}
      <path
        d="M17 4v22M6 15h22"
        fill="none"
        stroke={P.yellow}
        strokeWidth={2}
        strokeLinecap="butt"
      />
    </>
  ),
  /* Fill color (TASK 150 redraw, DPR2 pair): a tilted bucket (light grey front wall, darker top
     face, dark #5f5f5f outline) pouring a big blue blob at the right, over a wide light-grey bar.
     Measured official box 17x16 px — the glyph fills the whole button. */
  'back-color-icon': (
    <>
      {path('M19.5 13.5c4.2 1.4 6.8 4 6.6 6.8a3.6 3.6 0 0 1-7 .8z', P.blue)}
      {path('M13 3 22.5 10.5 14 22 4.5 14.5Z', P.white, '#5f5f5f', 1.8)}
      {path('M13 3 22.5 10.5 18.6 15 9.1 7.5Z', '#c4c4c4', '#5f5f5f', 1.3)}
      {rect(2, 25.5, 28, 5.5, '#d6d6d6', 0, '#8f8f8f')}
    </>
  ),
  /* TASK 150: the font-color "A" fills the glyph box like the reference (measured 17x16 px,
     grey #767676 A over a black bar on a light base). */
  'fore-color-icon': (
    <>
      {g('M1.8 22.5 12.4 3 23 22.5M4.9 16h15', '#767676', 2.8)}
      {rect(0.5, 24.2, 31, 6.8, '#dcdcdc', 0, '#9a9a9a')}
      {rect(3, 25.8, 26, 4.2, P.black, 0)}
    </>
  ),
  'ribbon-button-fill': (
    <>
      {path('M6 15 13 4l8 10-7 10z', P.white, P.gray, 1.8)}
      {path('M13 4 21 14l-4 5-8-10z', P.paleGray)}
      {g(
        'M19 18c2.5 2.5 3.5 4 3.5 5.2a2 2 0 0 1-4 0C18.5 22 19 20.5 19 18Z',
        P.blue,
        1.6,
      )}
      {rect(4, 26, 24, 4, P.yellow, 0)}
    </>
  ),
  /* TASK 63 item 8 — Orientation dropdown menu items (16px variants use the re-cut base glyph above). */
  'ribbon-control-dropdown-angleCounterclockwise': (
    <>
      {g('M9 25V11', P.blue, 2.2)}
      {path('M9 5 14 11H4z', P.blue)}
      {g('M19 11h6M22 8l3 3-3 3', P.orange, 1.8)}
      {g('M19 21h6', P.orange, 1.8)}
    </>
  ),
  'ribbon-control-dropdown-angleClockwise': (
    <>
      {g('M23 25V11', P.blue, 2.2)}
      {path('M23 5l5 6h-10z', P.blue)}
      {g('M7 11h6M10 8 7 11l3 3', P.orange, 1.8)}
      {g('M7 21h6', P.orange, 1.8)}
    </>
  ),
  'ribbon-control-dropdown-verticalText': (
    <>
      {g('M9 26V12', P.blue, 2.2)}
      {g('M6 12h6M6 17h6M6 21.5h6', P.orange, 1.8)}
      {g('M18 6h5', P.blue, 1.8)}
      {path('M20.5 6 17 26h7z', P.blue, P.blue, 1)}
    </>
  ),
  'ribbon-control-dropdown-rotateTextUp': (
    <>
      {g('M8 26V6', P.blue, 2.2)}
      {path('M8 3 12 8H4z', P.orange)}
      {g('M17 20h7', P.blue, 2)}
      {path('M20.5 12 17 26h7z', P.blue)}
    </>
  ),
  'ribbon-control-dropdown-rotateTextDown': (
    <>
      {g('M8 6v20', P.blue, 2.2)}
      {path('M8 29l4-5H4z', P.orange)}
      {g('M17 12h7', P.blue, 2)}
      {path('M20.5 6 17 20h7z', P.blue)}
    </>
  ),
  'ribbon-control-dropdown-formatCellAlignment': (
    <>
      {rect(5, 5, 22, 22, P.white, 2, P.gray)}
      {hair('M9 10h14M9 15h9M9 20h12', P.blue, 1.8)}
      {line('M9 25h14', P.blue, 2)}
    </>
  ),
};
