import React from 'react';
import {
  rect,
  P,
  g,
  hair,
  line,
  path,
  dot,
  GL,
  circle,
} from './primitives.tsx';
import { pivotGrid, gear, doc } from './composites.tsx';

export const basePivotIcons: Record<string, React.ReactNode> = {
  /* PivotTable glyphs. Class names follow the trial's customization
   * contract (users reference them); every drawing here is our own SVG. */
  'ribbon-button-insert-pivot-table': (
    <>
      {rect(5, 5, 22, 22, P.white, 2, P.gray)}
      {rect(8, 8, 6, 16, P.midBlue)}
      {rect(16, 8, 8, 5, P.paleGray)}
      {g('M22 27l-4-4M18 27l4-4', P.blue, 2.2)}
    </>
  ),
  'ribbon-button-pivot-table-from-data-table': (
    <>
      {rect(4, 8, 17, 17, P.white, 1, P.blue)}
      {rect(4, 8, 17, 5, P.blue)}
      {hair('M9 13v12M14 13v12', P.blue, 1.2)}
      {line('M22 20h6', P.green, 1.8)}
      {path('M25 17l3 3-3 3', 'none', P.green, 1.8)}
    </>
  ),
  'ribbon-button-pivot-table-analyze-options': (
    <>
      {pivotGrid(P.blue, P.lightBlue)}
      {gear(26, 26, 5.4, P.midGray)}
    </>
  ),
  'ribbon-button-pivot-table-field-setting': (
    <>
      {rect(6, 6, 17, 20, P.white, 1, P.deepBlue)}
      {hair('M6 12h17M6 18h17M12 6v20', P.deepBlue, 1.2)}
      {gear(24, 24, 6, P.blue)}
    </>
  ),
  'ribbon-button-pivot-table-expand-field': (
    <>
      {g('M7 10h10M10 17h9M13 24h8', P.gray, 2)}
      {g('M7 17h2.5M7 24h2.5', P.gray, 2)}
      {g('M23 10v14M16 17h14', P.green, 2.6)}
    </>
  ),
  'ribbon-button-pivot-table-collapse-field': (
    <>
      {g('M7 10h10M10 17h9M13 24h8', P.gray, 2)}
      {g('M7 17h2.5M7 24h2.5', P.gray, 2)}
      {g('M16 17h14', P.red, 2.6)}
    </>
  ),
  'ribbon-button-pivot-table-filter-connections': (
    <>
      {rect(5, 6, 18, 15, P.white, 1, P.gray)}
      {hair('M11 6v15M5 13h18', P.gray, 1.2)}
      {rect(5, 6, 6, 7, P.paleBlue)}
      {gear(24, 24, 6, P.blue)}
    </>
  ),
  'ribbon-button-pivot-table-group-selection': (
    <>
      {rect(5, 9, 14, 14, P.white, 1, P.gray)}
      {hair('M12 9v14', P.lightGray, 1.2)}
      {g('M21 16h8M25.5 11.5 29 16l-3.5 4.5', P.blue, 2)}
    </>
  ),
  'ribbon-button-pivot-table-ungroup': (
    <>
      {rect(7, 8, 8, 16, P.white, 1, P.gray)}
      {rect(17, 8, 8, 16, P.white, 1, P.gray)}
      {g('M16 4v24', P.lightGray, 1.4)}
      {g('M20 13l-8 6M20 19l-8-6', P.red, 2)}
    </>
  ),
  'ribbon-button-pivot-table-group-field': (
    <>
      {rect(7, 7, 18, 21, P.white, 1.5, P.gray)}
      {rect(7, 7, 18, 5, P.white)}
      {hair('M7 12h18', P.gray, 1.4)}
      {g('M12 4v6M20 4v6', P.gray, 1.6)}
      {dot(12, 4.5, 1.4, P.orange)}
      {dot(20, 4.5, 1.4, P.orange)}
      <g transform="translate(10.5 14) scale(0.75)">{g(GL.two, P.dark, 4)}</g>
    </>
  ),
  'ribbon-button-pivot-table-refresh': (
    <>
      {doc(P.white)}
      {g('M20 12a7.5 7.5 0 1 0 4 2.5', P.green, 2.4)}
      {path('M24 6.5l1 6.5-6.5-1', 'none', P.green, 2.4)}
    </>
  ),
  'ribbon-button-pivot-table-changeDataSource': (
    <>
      {rect(5, 5, 14, 22, P.white, 1, P.gray)}
      {path('M12 5l7 7h-7z', P.paleGray, P.gray, 1)}
      {rect(15, 15, 13, 13, P.white, 1, P.blue)}
      {rect(15, 15, 13, 4, P.blue)}
      {hair('M19.3 19v9M23.6 19v9', P.blue, 1)}
    </>
  ),
  'ribbon-button-pivot-table-clear': (
    <>
      {rect(6, 6, 17, 17, P.white, 1, P.gray)}
      {hair('M9 12h11M9 17h11M9 21h11', P.lightGray, 1.5)}
      {circle(23, 22, 6, P.white, P.red, 1.7)}
      {g('M20.7 19.7l4.6 4.6M25.3 19.7l-4.6 4.6', P.red, 1.7)}
    </>
  ),
  'ribbon-button-pivot-table-clear-all': (
    <>
      {rect(5, 6, 17, 17, P.white, 1, P.red)}
      {hair('M8 12h11M8 17h11M8 21h11', P.lightGray, 1.4)}
      {g('M21 10l7 7M28 10l-7 7', P.red, 2)}
    </>
  ),
  'ribbon-button-pivot-table-move': (
    <>
      {rect(6, 6, 13, 11, P.paleBlue, 1, P.blue)}
      {hair('M9 9h7M9 12h7', P.blue, 1.1)}
      {line('M13 20v6', P.green, 1.8)}
      {path('M10 23l3 4 3-4z', P.green)}
    </>
  ),
  'ribbon-button-pivot-table-fields-items-sets': (
    <>
      {rect(5, 7, 19, 15, P.white, 1, P.blue)}
      {hair('M5 12h19M12 7v15M19 7v15', P.blue, 1.2)}
      {rect(17, 17, 11, 10, P.paleBlue, 1, P.blue)}
      {hair('M20 21h5M20 24h5', P.blue, 1.4)}
    </>
  ),
  'ribbon-button-pivot-table-field-list': (
    <>
      {rect(4, 6, 17, 20, P.white, 1, P.deepBlue)}
      {hair('M4 12h17', P.deepBlue, 1.2)}
      {hair('M7 16h9M7 20h9M7 24h9', P.gray, 1.2)}
      {rect(18, 6, 10, 20, P.paleGray, 1, P.gray)}
    </>
  ),
  'ribbon-button-pivot-table-drill-button': (
    <>
      {rect(5, 8, 15, 16, P.white, 1, P.gray)}
      {hair('M5 14h15', P.lightGray, 1.2)}
      {rect(20, 10, 8, 8, P.white, 1, P.green)}
      {line('M24 12v4M22 14h4', P.green, 1.4)}
      {line('M20 22h8', P.green, 1.4)}
    </>
  ),
  'ribbon-button-pivot-table-field-headers': (
    <>
      {rect(5, 6, 22, 20, P.white, 1, P.blue)}
      {rect(5, 6, 22, 5, P.blue)}
      {rect(5, 6, 6, 20, P.paleBlue)}
      {hair('M11 11v15M5 16h22M5 21h22', P.blue, 1)}
    </>
  ),
  'ribbon-button-pivot-table-subtotal': (
    <>
      {rect(7, 4, 18, 24, P.white, 1, P.gray)}
      {hair('M11 10h10M11 15h10M11 25h10', P.blue, 1.6)}
      {hair('M11 20h6M11 30h6', P.lightGray, 1.6)}
    </>
  ),
  'ribbon-button-pivot-table-grand-total': (
    <>
      {rect(7, 4, 18, 24, P.white, 1, P.gray)}
      {hair('M11 10h10M11 15h10M11 25h10', P.blue, 1.6)}
      {line('M11 20h10', P.dark, 1.8)}
    </>
  ),
  'ribbon-button-pivot-table-report-layout': (
    <>
      {rect(7, 4, 18, 24, P.white, 1, P.gray)}
      {hair('M11 10h10M14 15h8M14 20h8M17 25h5', P.blue, 1.6)}
    </>
  ),
  'ribbon-button-pivot-table-blank-rows': (
    <>
      {rect(7, 4, 18, 24, P.white, 1, P.gray)}
      {rect(11, 8, 10, 4, P.blue)}
      {hair('M11 18h10M11 23h10M11 28h10', P.blue, 1.6)}
    </>
  ),
  'ribbon-button-pivot-table-not-subtotal': (
    <>
      {rect(6, 6, 20, 20, P.white, 1, P.gray)}
      {hair('M16 6v20M6 16h20', P.lightGray, 1.2)}
      {g('M8 8l16 16', P.red, 1.8)}
    </>
  ),
  'ribbon-button-pivot-table-subtotal-bottom': (
    <>
      {rect(6, 6, 20, 20, P.white, 1, P.blue)}
      {rect(6, 20, 20, 6, P.paleBlue)}
      {hair('M6 14h20M16 6v20', P.blue, 1)}
    </>
  ),
  'ribbon-button-pivot-table-subtotal-top': (
    <>
      {rect(6, 6, 20, 20, P.white, 1, P.blue)}
      {rect(6, 6, 20, 6, P.paleBlue)}
      {hair('M6 14h20M16 6v20', P.blue, 1)}
    </>
  ),
  'ribbon-button-pivot-table-off-row-col': (
    <>
      {rect(6, 6, 20, 20, P.white, 1, P.gray)}
      {hair('M6 20h20M20 6v20', P.lightGray, 1.4)}
      {g('M8 8l16 16', P.red, 1.6)}
    </>
  ),
  'ribbon-button-pivot-table-on-row-col': (
    <>
      {rect(6, 6, 20, 20, P.white, 1, P.blue)}
      {hair('M6 20h20M20 6v20', P.deepBlue, 2)}
    </>
  ),
  'ribbon-button-pivot-table-on-row': (
    <>
      {rect(6, 6, 20, 20, P.white, 1, P.blue)}
      {line('M6 20h20', P.deepBlue, 2)}
    </>
  ),
  'ribbon-button-pivot-table-on-col': (
    <>
      {rect(6, 6, 20, 20, P.white, 1, P.blue)}
      {line('M20 6v20', P.deepBlue, 2)}
    </>
  ),
  'ribbon-button-pivot-table-show-compact': (
    <>
      {rect(5, 7, 22, 18, P.white, 1, P.blue)}
      {line('M5 13h22', P.blue, 1.2)}
      {hair('M9 17h10M12 21h10', P.gray, 1.2)}
    </>
  ),
  'ribbon-button-pivot-table-show-outline': (
    <>
      {rect(5, 7, 22, 18, P.white, 1, P.blue)}
      {line('M5 13h22', P.blue, 1.2)}
      {hair('M9 17h13M15 21h13', P.gray, 1.2)}
    </>
  ),
  'ribbon-button-pivot-table-show-tabular': (
    <>
      {rect(5, 7, 22, 18, P.white, 1, P.blue)}
      {hair('M5 13h22M15 13v12', P.blue, 1.2)}
      {hair('M8 17h4M18 17h5', P.gray, 1.2)}
    </>
  ),
  'ribbon-button-pivot-table-repeat-all': (
    <>
      {rect(5, 7, 22, 18, P.white, 1, P.blue)}
      {line('M5 13h22', P.blue, 1.2)}
      {hair('M9 17h4M9 21h4', P.gray, 1.2)}
      {g('M22 16l3 3-3 3', P.green, 1.4)}
    </>
  ),
  'ribbon-button-pivot-table-not-repeat': (
    <>
      {rect(5, 7, 22, 18, P.white, 1, P.blue)}
      {line('M5 13h22', P.blue, 1.2)}
      {hair('M9 17h4M9 21h4', P.gray, 1.2)}
      {g('M27 24l-5-5', P.red, 1.8)}
    </>
  ),
  'ribbon-button-pivot-table-insert-blank-rows': (
    <>
      {rect(5, 7, 20, 16, P.white, 1, P.blue)}
      {hair('M5 12h20M5 18h20', P.lightGray, 1.2)}
      {line('M25 20v7M21.5 23.5h7', P.green, 1.6)}
    </>
  ),
  'ribbon-button-pivot-table-remove-blank-rows': (
    <>
      {rect(5, 7, 20, 16, P.white, 1, P.blue)}
      {hair('M5 12h20M5 18h20', P.lightGray, 1.2)}
      {line('M21.5 23.5h7', P.red, 1.6)}
    </>
  ),
  'ribbon-button-new-pivot-table-style': (
    <>
      {rect(5, 6, 18, 18, P.white, 1, P.blue)}
      {rect(5, 6, 18, 4, P.blue)}
      {hair('M5 15h18M14 10v14', P.blue, 1)}
      {rect(18, 18, 10, 10, P.white, 1, P.green)}
      {line('M23 20.5v5M20.5 23h5', P.green, 1.5)}
    </>
  ),
  /* TASK 65: Format Table gallery footer — a small blue table plus a star (own drawing). */
  'ribbon-button-new-table-style-element': (
    <>
      {rect(3, 5, 16, 14, P.white, 1, P.blue)}
      {rect(3, 5, 16, 4, P.blue)}
      {hair('M3 13h16M11 9v10', P.blue, 1)}
      <path
        d="M22 10.5l1.7 3.4 3.8.5-2.8 2.6.7 3.7-3.4-1.8-3.4 1.8.7-3.7-2.8-2.6 3.8-.5z"
        fill={P.orange}
        stroke={P.orange}
        strokeWidth="0.5"
      />
    </>
  ),
  'ribbon-button-clear-pivot-table-style': (
    <>
      {rect(5, 6, 18, 18, P.white, 1, P.gray)}
      {rect(5, 6, 18, 4, P.lightGray)}
      {hair('M5 15h18M14 10v14', P.lightGray, 1)}
      {circle(23, 22, 6, P.white, P.red, 1.6)}
      {g('M20.7 19.7l4.6 4.6M25.3 19.7l-4.6 4.6', P.red, 1.6)}
    </>
  ),
  'ribbon-thumbnail-pivot-table': <>{pivotGrid(P.blue, P.lightBlue)}</>,
  'ribbon-thumbnail-pivot-table-active-field': (
    <>
      {rect(6, 8, 20, 16, P.white, 1, P.blue)}
      {hair('M6 14h20M14 8v16', P.blue, 1.2)}
    </>
  ),
  'ribbon-thumbnail-pivot-table-group': (
    <>
      {rect(5, 8, 8, 14, P.paleBlue, 1, P.blue)}
      {rect(14, 8, 8, 14, P.paleBlue, 1, P.blue)}
      {rect(23, 8, 5, 14, P.white, 1, P.gray)}
    </>
  ),
  'ribbon-thumbnail-pivot-table-data': (
    <>
      {rect(8, 4, 16, 24, P.white, 1, P.blue)}
      {hair('M8 11h16M8 18h16M16 4v24', P.blue, 1.2)}
    </>
  ),
  'ribbon-thumbnail-pivot-table-actions': (
    <>
      {rect(6, 6, 16, 16, P.white, 1, P.gray)}
      {circle(22, 20, 7, P.white, P.red, 1.8)}
      {g('M19.5 17.5l5 5M24.5 17.5l-5 5', P.red, 1.8)}
    </>
  ),
  'ribbon-thumbnail-pivot-table-calculations': (
    <>
      {rect(7, 5, 18, 22, P.white, 1, P.blue)}
      {line('M11 11h10M16 6v10M11 22h10', P.blue, 1.8)}
    </>
  ),
  'ribbon-thumbnail-pivot-table-show': (
    <>
      {rect(5, 7, 22, 18, P.white, 1, P.blue)}
      {hair('M5 13h22M13 13v12', P.blue, 1.2)}
    </>
  ),
  'ribbon-thumbnail-pivot-table-layout': (
    <>
      {rect(5, 7, 22, 18, P.white, 1, P.blue)}
      {hair('M5 13h22M13 13v12', P.blue, 1.2)}
    </>
  ),
  'ribbon-thumbnail-pivot-table-options': (
    <>
      {rect(5, 6, 22, 20, P.white, 1, P.gray)}
      {rect(5, 6, 22, 5, P.deepBlue)}
      {rect(5, 11, 7, 15, P.paleBlue)}
      {hair('M12 13.5h15M12 18.5h15M12 23.5h15', P.gray, 1.2)}
    </>
  ),
  'ribbon-thumbnail-pivot-table-styles': (
    <>
      {rect(5, 6, 22, 20, P.white, 1, P.gray)}
      {rect(5, 6, 22, 5, P.deepBlue)}
      {rect(5, 11, 7, 5, P.blue)}
      {hair('M12 13.5h15M12 18.5h15M12 23.5h15', P.gray, 1.2)}
    </>
  ),
  'ribbon-button-table-from-data-table': (
    <>
      {rect(4, 7, 18, 18, P.white, 1, P.blue)}
      {rect(4, 7, 18, 5, P.blue)}
      {path('M22 16h7m-3-3l3 3-3 3', 'none', P.green, 2)}
    </>
  ),
  'ribbon-thumbnail-illustration': (
    <>
      {rect(4, 5, 17, 17, P.paleBlue, 1, P.blue)}
      {path('M7 18l5-6 4 4 3-3 4 5z', P.blue)}
      {circle(20, 8, 6, P.paleYellow, P.gold)}
      {hair('M4 27h24', P.gray, 2)}
    </>
  ),
  'ribbon-thumbnail-hyperlink': (
    <>
      {line('M13 18a6 6 0 0 1 0-8l3-3a6 6 0 0 1 9 9l-2 2', P.blue, 2)}
      {line('M19 14a6 6 0 0 1 0 9l-3 3a6 6 0 0 1-9-9l2-2', P.blue, 2)}
      {line('M12 20l8-8', P.blue, 2.4)}
    </>
  ),
  'ribbon-thumbnail-insertTextBox': (
    <>
      {rect(5, 7, 22, 18, P.white, 1, P.gray)}
      {g(GL.A, P.blue, 2.6)}
    </>
  ),
};
