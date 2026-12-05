import React from 'react';
import { bGrid, bEdge } from './border-pieces.tsx';
import {
  rect,
  P,
  hair,
  g,
  path,
  GL,
  oval,
  dot,
  line,
  circle,
} from './primitives.tsx';

export const baseCellMenuIcons: Record<string, React.ReactNode> = {
  /* --- Number-format gallery icons (combo dropdown) ---------------------- */
  // Trial: the "Bottom Border" dropdown glyph (dashed grey 3x3 grid, solid blue bottom edge).
  'ribbon-button-border': (
    <>
      {bGrid([27])}
      {bEdge('M4 27h26')}
    </>
  ),
  'ribbon-button-page-portrait': <>{rect(10, 5, 13, 22, P.white, 1, P.dark)}</>,
  'ribbon-button-page-landscape': (
    <>{rect(6, 10, 22, 13, P.white, 1, P.dark)}</>
  ),
  'ribbon-button-page-orientation': (
    <>
      {rect(5, 6, 12, 17, P.white, 1, P.dark)}
      {rect(14, 13, 14, 10, P.white, 1, P.dark)}
    </>
  ),
  // Cells-group dropdown lists (TASK 51): every official item carries a coloured glyph.
  'ribbon-button-insert-cells': (
    <>
      {rect(5, 5, 10, 10, P.white, 0.5, P.blue)}
      {rect(17, 17, 10, 10, P.white, 0.5, P.blue)}
      {hair('M15 10h4M10 15v4', P.midBlue, 1.4)}
      {g('M20 6v8M17 11l3 3 3-3', P.green, 2)}
      {g('M6 20h8M11 17l3 3-3 3', P.blue, 2)}
    </>
  ),
  'ribbon-button-delete-cells': (
    <>
      {rect(5, 5, 10, 10, P.white, 0.5, P.blue)}
      {rect(17, 17, 10, 10, P.white, 0.5, P.blue)}
      {hair('M15 10h4M10 15v4', P.midBlue, 1.4)}
      {g('M17 17l8 8M25 17l-8 8', P.red, 2.2)}
    </>
  ),
  'ribbon-button-insert-sheet-rows': (
    <>
      {rect(6, 6, 20, 5, P.white, 0.5, P.blue)}
      {rect(6, 21, 20, 5, P.white, 0.5, P.blue)}
      {rect(6, 13.5, 20, 5, P.paleBlue, 0.5, P.blue)}
      {g('M16 1v5M13.5 3.5l2.5 2.5 2.5-2.5', P.green, 1.8)}
    </>
  ),
  'ribbon-button-insert-sheet-columns': (
    <>
      {rect(6, 6, 5, 20, P.white, 0.5, P.blue)}
      {rect(21, 6, 5, 20, P.white, 0.5, P.blue)}
      {rect(13.5, 6, 5, 20, P.paleBlue, 0.5, P.blue)}
      {g('M1 16h5M3.5 13.5l2.5 2.5 2.5-2.5', P.green, 1.8)}
    </>
  ),
  'ribbon-button-insert-sheet': (
    <>
      {rect(4, 5, 19, 15, P.white, 1, P.blue)}
      {hair('M4 10h19M4 15h19M10 5v15M16 5v15', P.blue, 1.2)}
      {g('M25 21v8M21 25h8', P.green, 2.6)}
    </>
  ),
  'ribbon-button-delete-sheet-rows': (
    <>
      {rect(6, 6, 20, 5, P.white, 0.5, P.blue)}
      {rect(6, 21, 20, 5, P.white, 0.5, P.blue)}
      {rect(6, 13.5, 20, 5, P.paleBlue, 0.5, P.blue)}
      {g('M13 15.5l6 0', P.red, 2.4)}
    </>
  ),
  'ribbon-button-delete-sheet-columns': (
    <>
      {rect(6, 6, 5, 20, P.white, 0.5, P.blue)}
      {rect(21, 6, 5, 20, P.white, 0.5, P.blue)}
      {rect(13.5, 6, 5, 20, P.paleBlue, 0.5, P.blue)}
      {g('M15.5 13v6', P.red, 2.4)}
    </>
  ),
  'ribbon-button-delete-sheet': (
    <>
      {rect(4, 5, 19, 15, P.white, 1, P.blue)}
      {hair('M4 10h19M4 15h19M10 5v15M16 5v15', P.blue, 1.2)}
      {g('M21 21l8 8M29 21l-8 8', P.red, 2.4)}
    </>
  ),
  'ribbon-button-row-height': (
    <>
      {rect(9, 5, 18, 6, P.white, 0.5, P.blue)}
      {rect(9, 21, 18, 6, P.white, 0.5, P.blue)}
      {g('M4 8v16M1 11l3-3 3 3M1 21l3 3 3-3', P.orange, 1.8)}
    </>
  ),
  'ribbon-button-column-width': (
    <>
      {rect(5, 9, 6, 18, P.white, 0.5, P.blue)}
      {rect(21, 9, 6, 18, P.white, 0.5, P.blue)}
      {g('M8 16h16M11 13l-3 3 3 3M21 13l3 3-3 3', P.blue, 1.8)}
    </>
  ),
  'ribbon-button-protect-sheet': (
    <>
      {rect(3, 13, 17, 14, P.white, 1, P.blue)}
      {hair('M3 18h17M3 23h17M9 13v14', P.blue, 1.1)}
      {path('M23 22v-3a4 4 0 0 1 8 0v3', P.white, P.red, 2)}
      {rect(21, 21, 12, 9, P.red, 1.5)}
    </>
  ),
  'ribbon-button-unlock-cells': (
    <>
      {path('M9 16v-4a5 5 0 0 1 10 0', P.white, P.dark, 2.2)}
      {rect(6, 16, 15, 12, P.dark, 1.5)}
    </>
  ),
  'context-transform-cells': (
    <>
      {rect(4, 6, 14, 14, P.white, 1, P.blue)}
      {hair('M11 6v14M4 13h14', P.lightBlue, 1.2)}
      {g('M21 9h6M24 6l3 3-3 3', P.green, 1.6)}
      {g('M27 20h-6M24 17l-3 3 3 3', P.green, 1.6)}
      {rect(12, 18, 10, 8, P.white, 1, P.blue)}
    </>
  ),
  'context-table-totals': (
    <>
      {rect(5, 6, 22, 20, P.white, 1, P.gray)}
      {hair('M5 13h22M5 19h22M12.5 6v20M19.5 6v20', P.lightGray, 1.2)}
      {rect(5, 19, 22, 7, P.paleBlue, 0, P.blue)}
    </>
  ),
  'context-convert-range': (
    <>
      {rect(5, 6, 16, 16, P.paleBlue, 1, P.blue)}
      {hair('M13 6v16M5 14h16', P.blue, 1)}
      {g('M24 12v14M20 22l4 4 4-4', P.green, 2)}
    </>
  ),
  'context-convert-datatable': (
    <>
      {rect(8, 5, 20, 18, P.white, 1, P.gray)}
      {rect(8, 5, 20, 5, P.midBlue)}
      {hair('M15 5v18M22 5v18M8 16h20', P.lightGray, 1.2)}
      {path('M4 16 10 22l-6 0z', 'none', P.green, 1.6)}
    </>
  ),
  'context-insert-columns-left': (
    <>
      {rect(4, 7, 6, 18, P.lightBlue, 0.5, P.blue)}
      {rect(14, 7, 14, 18, P.white, 0.5, P.gray)}
      {hair('M21 7v18', P.lightGray, 1)}
      {g('M10 16h2M11 11v10', P.orange, 1.8)}
    </>
  ),
  'context-insert-columns-right': (
    <>
      {rect(14, 7, 6, 18, P.lightBlue, 0.5, P.blue)}
      {rect(4, 7, 14, 18, P.white, 0.5, P.gray)}
      {hair('M11 7v18', P.lightGray, 1)}
      {g('M21 16h2M22 11v10', P.orange, 1.8)}
    </>
  ),
  'context-insert-rows-above': (
    <>
      {rect(6, 4, 20, 6, P.lightBlue, 0.5, P.blue)}
      {rect(6, 14, 20, 14, P.white, 0.5, P.gray)}
      {hair('M6 21h20', P.lightGray, 1)}
      {g('M16 10v2M11 11h10', P.orange, 1.8)}
    </>
  ),
  'context-insert-rows-below': (
    <>
      {rect(6, 22, 20, 6, P.lightBlue, 0.5, P.blue)}
      {rect(6, 4, 20, 14, P.white, 0.5, P.gray)}
      {hair('M6 11h20', P.lightGray, 1)}
      {g('M16 18v2M11 19h10', P.orange, 1.8)}
    </>
  ),
  'context-delete-columns': (
    <>
      {rect(4, 7, 10, 18, P.white, 0.5, P.gray)}
      {rect(18, 7, 10, 18, P.white, 0.5, P.gray)}
      {rect(14, 7, 4, 18, P.paleRed, 0, P.red)}
    </>
  ),
  'context-delete-rows': (
    <>
      {rect(6, 4, 20, 10, P.white, 0.5, P.gray)}
      {rect(6, 18, 20, 10, P.white, 0.5, P.gray)}
      {rect(6, 14, 20, 4, P.paleRed, 0, P.red)}
    </>
  ),
  'number-format-general': (
    <>
      <g transform="translate(10 1) scale(0.5)">{g(GL.one, P.dark, 4)}</g>
      <g transform="translate(2 13) scale(0.42)">{g('M2 20h12', P.dark, 3)}</g>
      <g transform="translate(2 19) scale(0.42)">{g('M2 20h8', P.dark, 3)}</g>
      {oval(24, 21, 2, 2.4, P.blue, 1.4)}
      {oval(26.5, 25, 2, 2.4, P.blue, 1.4)}
      {oval(22.5, 25, 2, 2.4, P.blue, 1.4)}
    </>
  ),
  'number-format-number': (
    <>
      <g transform="translate(1 8) scale(0.7)">{g(GL.one, P.gray, 4)}</g>
      <g transform="translate(10 8) scale(0.7)">{g(GL.two, P.gray, 4)}</g>
      {dot(24, 25, 1.6, P.gray)}
    </>
  ),
  'number-format-currency': (
    <>
      {rect(4, 9, 24, 15, P.paleYellow, 1.5, P.gold)}
      {g(
        'M12 12c-1-1-2.2-1.6-3.6-1.6-2 0-3.4 1.2-3.4 2.8 0 3.3 6.8 2 6.8 6 0 1.9-1.7 3.2-4 3.2-1.6 0-3-.6-4-1.6',
        P.green,
        1.6,
      )}
      {line('M9 9v13', P.green, 1.4)}
      {dot(24, 16.5, 2.6, P.midBlue)}
    </>
  ),
  'number-format-accounting': (
    <>
      {rect(4, 6, 24, 20, P.white, 1.5, P.gray)}
      {rect(4, 6, 24, 5, P.midBlue)}
      {g(
        'M12 16c-1-1-2.2-1.5-3.6-1.5-2 0-3.3 1.1-3.3 2.7 0 3.1 6.6 1.9 6.6 5.7 0 1.8-1.6 3-3.9 3-1.6 0-3-.6-4-1.5',
        P.blue,
        1.6,
      )}
      {line('M9 13.5v13', P.blue, 1.3)}
      {hair('M16 26h10', P.gray, 1.4)}
    </>
  ),
  'number-format-shortdate': (
    <>
      {rect(5, 7, 22, 20, P.white, 1.5, P.gray)}
      {rect(5, 7, 22, 5, P.midBlue)}
      {hair('M9 16h4M9 21h4M16 16h4M16 21h4', P.gray, 1.6)}
    </>
  ),
  'number-format-longdate': (
    <>
      {rect(5, 7, 22, 20, P.white, 1.5, P.gray)}
      {rect(5, 7, 22, 5, P.blue)}
      {g('M10 4v6M22 4v6', P.gray, 1.6)}
      {hair('M9 17h14M9 22h9', P.gray, 1.6)}
    </>
  ),
  'number-format-time': (
    <>
      {circle(16, 17, 10, P.white, P.gray, 1.8)}
      {line('M16 17v-6M16 17l5 3', P.blue, 2)}
    </>
  ),
  'number-format-percentage': (
    <>
      {g('M7 24 25 8', P.blue, 2.4)}
      {oval(10, 11, 3.4, 4, P.blue, 1.8)}
      {oval(22, 21, 3.4, 4, P.blue, 1.8)}
    </>
  ),
  'number-format-fraction': (
    <>
      <g transform="translate(6 1) scale(0.5)">{g(GL.one, P.gray, 4)}</g>
      {line('M6 26 26 6', P.gray, 2)}
      <g transform="translate(15 13) scale(0.52)">{g(GL.two, P.gray, 4)}</g>
    </>
  ),
  'number-format-scientific': (
    <>
      <g transform="translate(1 10) scale(0.66)">{g(GL.one, P.gray, 4)}</g>
      <g transform="translate(9 10) scale(0.66)">
        {oval(8, 12, 4.5, 6.5, P.gray, 4)}
      </g>
      <g transform="translate(18 4) scale(0.34)">
        {g('M2 14l11 12M13 14 2 26', P.gray, 6)}
      </g>
    </>
  ),
  'number-format-text': (
    <>
      {oval(9, 21.5, 4.2, 4.6, P.gray, 1.8)}
      {line('M13.2 17v9.5', P.gray, 1.8)}
      {line('M19 9.5v17', P.gray, 1.8)}
      {oval(22.5, 22, 3.8, 4.4, P.gray, 1.8)}
    </>
  ),
};
