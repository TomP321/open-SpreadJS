import React from 'react';
import {
  rect,
  P,
  hair,
  g,
  path,
  circle,
  line,
  GL,
  dot,
} from './primitives.tsx';
import { chartFrame, pageFrame } from './composites.tsx';

export const baseContextIcons: Record<string, React.ReactNode> = {
  // Chart context-menu row glyphs (TASK 55) — our own drawings following the trial's motifs.
  'context-chart-reset': (
    <>
      {rect(5, 4, 17, 24, P.white, 1, P.gray)}
      {rect(5, 4, 17, 5, P.blue, 0)}
      {hair('M5 14h17M5 19.5h17M13 9.5v18', P.lightGray, 1.2)}
      {g('M25 12a6 6 0 1 1-2 6.5', P.blue, 2)}
      {g('M25 8v4.4h-4.4', P.blue, 2)}
    </>
  ),
  'context-chart-type': (
    <>
      {rect(5, 14, 5, 13, P.blue, 0)}
      {rect(13.5, 8, 5, 19, P.orange, 0)}
      {rect(22, 11, 5, 16, P.yellow, 0)}
      {hair('M4 27h24', P.gray, 1.6)}
    </>
  ),
  'context-chart-selectdata': (
    <>
      {rect(4, 5, 17, 15, P.white, 1, P.gray)}
      {rect(4, 5, 17, 4, P.midBlue, 0)}
      {hair('M4 13h17M12.5 9.5v10.5', P.lightGray, 1.1)}
      {rect(17, 17, 3.5, 8, P.blue, 0)}
      {rect(22, 13, 3.5, 12, P.orange, 0)}
      {rect(27, 20, 3, 5, P.yellow, 0)}
    </>
  ),
  'context-chart-move': (
    <>
      {rect(4, 6, 24, 16, P.white, 1.5, P.blue)}
      {hair('M11 17l4-5 4 4 5-6', P.blue, 1.8)}
      {rect(14, 22, 4, 3, P.blue, 0)}
      {g('M8 27h16', P.blue, 2)}
    </>
  ),
  'context-chart-formatseries': (
    <>
      {rect(5, 15, 4.5, 12, P.blue, 0)}
      {rect(11.5, 10, 4.5, 17, P.paleBlue, 0)}
      {path('M24 5l4 4-11 11-4-1z', P.yellow, P.gold, 1.4)}
      {g('M13 19l-1.5 4 4-1.5', P.gold, 1.4)}
    </>
  ),
  'context-chart-group': (
    <>
      {rect(14, 14, 12, 12, P.white, 1, P.gray)}
      {rect(5, 5, 12, 12, P.white, 1, P.blue)}
      {rect(3.5, 3.5, 3, 3, P.blue, 0.5)}
      {rect(15.5, 3.5, 3, 3, P.blue, 0.5)}
      {rect(3.5, 15.5, 3, 3, P.blue, 0.5)}
      {rect(15.5, 15.5, 3, 3, P.blue, 0.5)}
    </>
  ),
  // Cell Styles gallery footers (TASK 55): new-style = mini table + starburst; manage = list + cog.
  'gallery-new-cell-style': (
    <>
      {rect(4, 7, 18, 16, P.white, 1, P.blue)}
      {hair('M10 7v16M16 7v16M4 12.3h18M4 17.7h18', P.lightBlue, 1.2)}
      {g('M24 11v11M19 13.5l10 6M29 13.5l-10 6', P.orange, 2)}
    </>
  ),
  'gallery-manage-cell-states': (
    <>
      {rect(5, 4, 16, 24, P.white, 1, P.gray)}
      {hair('M9 10h8M9 15h8M9 20h6', P.gray, 1.4)}
      {circle(23, 21, 5.5, P.paleBlue, P.blue, 1.6)}
      {g('M23 17.5v7M19.5 21h7', P.blue, 1.6)}
    </>
  ),
  // Focus Cell dropdown toggle row (TASK 55): the trial shows a checkbox glyph; unchecked = empty
  // square (class ribbon-button-focuscell-unchecked in the trial DOM).
  'ribbon-button-focuscell-unchecked': (
    <>{rect(6, 6, 20, 20, '#ffffff', 2, '#8c8c8c')}</>
  ),
  // Plain green check (Calculation options "Automatic" row, TASK 55).
  'context-check-green': <>{g('M5 17l7 7L28 7', P.green, 3.6)}</>,
  /* Context-menu paste tiles (TASK 55): yellow clipboard with clip on top and the motif at the
     lower right (white page / fx / 123 / %-brush / %-123 / %-fx) — our own geometry. */
  'context-paste-all': (
    <>
      {rect(4, 5, 15, 23, P.yellow, 1.5, P.gold)}
      {rect(8, 2.5, 7, 5, P.paleGray, 1, P.gray)}
      {path('M15 14h8l4 4v10h-12z', P.white, P.dark, 1.4)}
      {path('M23 14v4h4', P.white, P.dark, 1.2)}
    </>
  ),
  'context-paste-formula': (
    <>
      {rect(4, 5, 15, 23, P.yellow, 1.5, P.gold)}
      {rect(8, 2.5, 7, 5, P.paleGray, 1, P.gray)}
      <g transform="translate(14 13) scale(0.6)">
        {g(
          'M10 4C13 0 16 -0.5 18 -0.5c2 0 3 1 3 2.2 0 1.9-2 3.2-4.4 3.2M7 9h10M13 9c0 8-2.5 14-6 18',
          P.dark,
          2.4,
        )}
      </g>
      {g('M19 20l8 9M27 20l-8 9', P.dark, 2)}
    </>
  ),
  'context-paste-values': (
    <>
      {rect(4, 5, 15, 23, P.yellow, 1.5, P.gold)}
      {rect(8, 2.5, 7, 5, P.paleGray, 1, P.gray)}
      <g
        transform="translate(15 17) scale(0.36)"
        fill="none"
        stroke="#3b3b3b"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 8l5-5v18" />
        <path d="M14 8a5 5 0 1 1 9 3.5L13 21h11" />
      </g>
      {g('M21 27.5a4 3.4 0 1 1 6.5 2.6L21 30h8', P.dark, 1.8)}
    </>
  ),
  'context-paste-formatting': (
    <>
      {rect(4, 5, 15, 23, P.yellow, 1.5, P.gold)}
      {rect(8, 2.5, 7, 5, P.paleGray, 1, P.gray)}
      {line('M11 15a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 1 0 0 5.2Z', P.dark, 1.8)}
      {g('M17 8 10 22', P.dark, 1.8)}
      {line('M18 19a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 1 0 0-5.2Z', P.dark, 1.8)}
      {g('M20 26l6-6 3.6 3.6-6 6-5 1.4z', P.blue)}
    </>
  ),
  'context-paste-values-formatting': (
    <>
      {rect(4, 5, 15, 23, P.yellow, 1.5, P.gold)}
      {rect(8, 2.5, 7, 5, P.paleGray, 1, P.gray)}
      {line('M10 14a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 1 0 0 4.8Z', P.dark, 1.7)}
      {g('M16 7 9 21', P.dark, 1.7)}
      {line('M17 18a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 1 0 0-4.8Z', P.dark, 1.7)}
      <g
        transform="translate(19 24) scale(0.3)"
        fill="none"
        stroke="#3b3b3b"
        strokeWidth="4.5"
        strokeLinecap="round"
      >
        <path d="M2 6l4-4v14" />
        <path d="M12 6a4 4 0 1 1 7 3L11 17h9" />
        <path d="M25 13.5a3.4 3.4 0 1 1 5.5 2.6L25 17h6" />
      </g>
    </>
  ),
  'context-paste-formula-formatting': (
    <>
      {rect(4, 5, 15, 23, P.yellow, 1.5, P.gold)}
      {rect(8, 2.5, 7, 5, P.paleGray, 1, P.gray)}
      {line('M10 14a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 1 0 0 4.8Z', P.dark, 1.7)}
      {g('M16 7 9 21', P.dark, 1.7)}
      {line('M17 18a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 1 0 0-4.8Z', P.dark, 1.7)}
      <g transform="translate(19 22) scale(0.42)">
        {g(
          'M10 3C13-1 16-1.5 18-1.5c2 0 3 1 3 2.2 0 1.9-2 3.2-4.4 3.2M7 7h10M12 7c0 7-2 11-5 14',
          P.dark,
          2.6,
        )}
      </g>
      {g('M21 27l6 5M27 27l-6 5', P.dark, 2)}
    </>
  ),
  'ribbon-control-dropdown-greater-than': (
    <>
      {g('M10 9l9 7-9 7', P.blue, 2.4)}
      {rect(19, 8, 9, 9, 'none', 0, P.lightGray)}
    </>
  ),
  'ribbon-control-dropdown-less-than': (
    <>
      {g('M19 9l-9 7 9 7', P.blue, 2.4)}
      {rect(19, 8, 9, 9, 'none', 0, P.lightGray)}
    </>
  ),
  'ribbon-control-dropdown-between': (
    <>
      {g('M15 9l-7 7 7 7M20 9l7 7-7 7', P.blue, 2.2)}
      {rect(21, 8, 7, 9, 'none', 0, P.lightGray)}
    </>
  ),
  'ribbon-control-dropdown-equal-to': (
    <>{line('M8 12h16M8 18h16', P.blue, 2.4)}</>
  ),
  'ribbon-control-dropdown-text-that-contains': (
    <>
      <g transform="translate(4 6) scale(0.8)">{g(GL.A, P.blue, 3)}</g>
      {rect(19, 8, 9, 9, 'none', 0, P.lightGray)}
    </>
  ),
  'ribbon-control-dropdown-a-date-occurring': (
    <>
      {rect(5, 9, 14, 13, P.white, 1, P.blue)}
      {hair('M5 13h14M9 6v5M15 6v5', P.blue, 1.3)}
    </>
  ),
  'ribbon-control-dropdown-duplicate-values': (
    <>
      {rect(4, 5, 10, 10, P.paleBlue, 1, P.blue)}
      {rect(8, 10, 10, 10, P.paleYellow, 1, P.gold)}
    </>
  ),
  'ribbon-control-dropdown-top-10-items': (
    <>
      <g transform="translate(3 8) scale(0.62)">{g(GL.one, P.blue, 4)}</g>
      <g transform="translate(11 8) scale(0.62)">
        {g('M2 16a7 7 0 1 1 14 0 7 7 0 0 1-14 0', P.blue, 4)}
      </g>
      {path('M22 8l8 8-8 8z', P.green)}
    </>
  ),
  'ribbon-control-dropdown-top-10-percent': (
    <>
      <g transform="translate(2 10) scale(0.5)">{g(GL.one, P.blue, 4.5)}</g>
      <g transform="translate(9 10) scale(0.5)">
        {g('M2 14a7 7 0 1 1 14 0 7 7 0 0 1-14 0', P.blue, 4)}
      </g>
      {g('M22 10 30 24', P.blue, 2)}
      {dot(22, 10.5, 1.6, P.blue)}
      {dot(29, 23, 1.6, P.blue)}
    </>
  ),
  'ribbon-control-dropdown-bottom-10-items': (
    <>
      <g transform="translate(3 8) scale(0.62)">{g(GL.one, P.blue, 4)}</g>
      <g transform="translate(11 8) scale(0.62)">
        {g('M2 16a7 7 0 1 1 14 0 7 7 0 0 1-14 0', P.blue, 4)}
      </g>
      {path('M22 24l8-8-8-8z', P.orange)}
    </>
  ),
  'ribbon-control-dropdown-bottom-10-percent': (
    <>
      <g transform="translate(2 10) scale(0.5)">{g(GL.one, P.blue, 4.5)}</g>
      <g transform="translate(9 10) scale(0.5)">
        {g('M2 14a7 7 0 1 1 14 0 7 7 0 0 1-14 0', P.blue, 4)}
      </g>
      {g('M22 10 30 24', P.blue, 2)}
      {dot(22, 10.5, 1.6, P.blue)}
      {dot(29, 23, 1.6, P.blue)}
    </>
  ),
  'ribbon-control-dropdown-above-average': (
    <>
      {path('M4 24l12-12 12 12z', P.paleGreen, P.green, 1.5)}
      {line('M4 28h24', P.gray, 1.8)}
    </>
  ),
  'ribbon-control-dropdown-below-average': (
    <>
      {path('M4 8l12 12L28 8z', P.paleOrange, P.orange, 1.5)}
      {line('M4 5h24', P.gray, 1.8)}
    </>
  ),
  'ribbon-control-dropdown-new-rule': (
    <>
      {rect(4, 4, 24, 24, P.paleBlue, 2, P.blue)}
      {line('M16 9v14M9 16h14', P.green, 3)}
    </>
  ),
  'ribbon-control-dropdown-manage-rules': (
    <>
      {rect(4, 4, 24, 24, P.white, 2, P.gray)}
      {hair('M9 11h14M9 16h14M9 21h9', P.blue, 1.6)}
      {circle(24, 21, 4, P.paleGreen, P.green)}
    </>
  ),
  'ribbon-button-chart-column': chartFrame(
    <>
      {rect(10, 16, 3, 8, P.blue, 0)}
      {rect(15, 11, 3, 13, P.yellow, 0)}
      {rect(20, 7, 3, 17, P.red, 0)}
    </>,
  ),
  'ribbon-button-chart-treemap': (
    <>
      {rect(4, 4, 15, 24, P.blue, 0)}
      {rect(21, 4, 7, 9, P.orange, 0)}
      {rect(21, 15, 7, 13, P.green, 0)}
    </>
  ),
  'ribbon-button-chart-funnel': (
    <>
      {path('M3 5h26l-5 6H8z', P.blue)}
      {path('M8 13h16l-4 6h-8z', P.orange)}
      {path('M12 21h8l-3 6h-2z', P.green)}
    </>
  ),
  'ribbon-button-chart-line': chartFrame(
    <>
      {line('M9 20l5-9 5 5 7-9', P.blue, 2)}
      {line('M9 14l5 5 5-7 7 8', P.orange, 2)}
    </>,
  ),
  'ribbon-button-chart-pie': (
    <>
      {circle(16, 17, 12, P.blue)}
      {path('M16 17V5a12 12 0 0 1 12 12z', P.orange)}
      {path('M16 17h12a12 12 0 0 1-6 10.4z', P.green)}
      {line('M16 5v12l6 10.4M16 17h12', P.white, 1)}
    </>
  ),
  'ribbon-button-chart-combo': chartFrame(
    <>
      {rect(9, 16, 4, 8, P.blue, 0)}
      {rect(16, 12, 4, 12, P.paleBlue, 0)}
      {rect(23, 7, 4, 17, P.blue, 0)}
      {line('M8 15l7-7 6 8 7-5', P.orange, 2)}
    </>,
  ),
  'ribbon-button-chart-scatter': chartFrame(
    <>
      {dot(10, 19, 2, P.blue)}
      {dot(14, 14, 2, P.blue)}
      {dot(23, 10, 2, P.blue)}
      {dot(18, 20, 2, P.orange)}
      {dot(25, 16, 2, P.orange)}
    </>,
  ),
  'ribbon-button-sparklines': (
    <>
      {rect(3, 5, 26, 22, P.white, 1, P.gray)}
      {line('M6 22l5-9 5 6 4-10 6 6', P.blue, 2)}
      {dot(11, 13, 2, P.orange)}
      {dot(20, 9, 2, P.green)}
    </>
  ),
  'ribbon-button-margins': pageFrame(
    <>
      {rect(11, 7, 10, 18, P.paleBlue, 0, P.blue)}
      {hair('M13 11h6M13 15h6M13 19h4', P.gray, 1)}
    </>,
  ),
  'ribbon-button-paper-size': pageFrame(
    <>
      {hair('M11 9h10M11 13h10M11 17h7', P.gray, 1.5)}
      {g('M7 5v22M4 8l3-3 3 3M4 24l3 3 3-3', P.blue, 1.8)}
      {g('M9 5h14M12 2l-3 3 3 3M20 2l3 3-3 3', P.blue, 1.8)}
    </>,
  ),
  'ribbon-button-print-area': (
    <>
      {rect(5, 3, 16, 22, P.white, 1, P.gray)}
      {g('M3 22h9v6H3z', P.blue, 1.6)}
      {rect(4, 20, 10, 3, P.paleGray, 0.5, P.gray)}
      {dot(11.5, 24.5, 1, P.blue)}
      {g('M17 25l3 2 1-2', P.gray, 1.4)}
    </>
  ),
  'ribbon-button-breaks': (
    <>
      {hair('M5.3 0V10.7H25.3V0', P.gray, 1.6)}
      <path
        d="M1.3 14.7H30.7"
        fill="none"
        stroke={P.midBlue}
        strokeWidth={1.6}
        strokeDasharray="4.4 2.2"
        strokeLinecap="butt"
      />
      {hair('M5.3 30.7V20H25.3V30.7', P.gray, 1.6)}
    </>
  ),
  'ribbon-button-focuscell': (
    <>
      {rect(11, 4, 10, 10, P.lightBlue, 0, P.blue)}
      {rect(11, 18, 10, 10, P.lightBlue, 0, P.blue)}
      {rect(4, 11, 10, 10, P.lightBlue, 0, P.blue)}
      {rect(18, 11, 10, 10, P.lightBlue, 0, P.blue)}
      {rect(11, 11, 10, 10, P.white, 0, P.blue)}
    </>
  ),
  'ribbon-button-focuscellcolor': (
    <>
      {path(
        'M16 4c7.2 0 12.5 4.6 12.5 10.6 0 3.8-2.6 6.2-5.8 6.2h-2.4c-1.8 0-3 1.2-3 2.6 0 .8.3 1.3.8 1.9.5.6.8 1.2.8 2 0 1.5-1.2 2.7-3 2.7C9.4 30 4 24.6 4 17 4 9.8 9.4 4 16 4Z',
        P.paleYellow,
        P.gray,
        1.5,
      )}
      {dot(10, 10.5, 1.8, '#e65249')}
      {dot(16, 8.5, 1.8, '#ffca00')}
      {dot(21.5, 10.5, 1.8, '#45ba6f')}
      {dot(8, 16, 1.8, '#367fc9')}
      {g('M23 20l6.5 6.5-2 2-6.5-6.5z', '#367fc9')}
      {path('M27.5 26.5 31 31l-4.5-1z', P.gray)}
    </>
  ),
};
