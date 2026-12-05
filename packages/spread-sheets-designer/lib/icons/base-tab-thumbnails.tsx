import React from 'react';
import {
  P,
  g,
  rect,
  hair,
  line,
  path,
  GL,
  circle,
  dot,
} from './primitives.tsx';
import { gear } from './composites.tsx';

export const baseTabThumbnailsIcons: Record<string, React.ReactNode> = {
  /* TASK 63 item 8 — Themes big button (trial: white page with folded top-right corner,
     grey #7b818d outline, serif "Aa" in slate #44546A, a row of theme swatches along the
     bottom: blue, orange, grey, yellow, blue, green). */
  'ribbon-thumbnail-themes': (
    <>
      <path
        d="M23 7v21H3V2h15z"
        fill={P.white}
        stroke="#7b818d"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <path
        d="M18 2v5h5"
        fill="none"
        stroke="#7b818d"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {g('M7 21 10.4 10.5 13.8 21M8.3 17.2h3.6', '#44546a', 2)}
      {g(
        'M19.8 21V14.6a2.6 2.6 0 0 0-5.2 0 2.6 2.6 0 0 0 5.2 0M17.3 21v-5.5',
        '#44546a',
        2,
      )}
      {rect(4.5, 26, 3.4, 3.2, P.blue, 0)}
      {rect(8.8, 26, 3.4, 3.2, P.orange, 0)}
      {rect(13.1, 26, 3.4, 3.2, P.paleGray, 0)}
      {rect(17.4, 26, 3.4, 3.2, P.yellow, 0)}
      {rect(21.7, 26, 3.4, 3.2, P.deepBlue, 0)}
      {rect(26, 26, 3.4, 3.2, P.green, 0)}
    </>
  ),
  /* Page Layout > Themes rows (TASK 104): Colors is the four-quadrant swatch square (slate /
     pale / steel blue / orange) in a heavy black frame; Fonts is a bold dark serif "A" in a
     black box. Own geometry, colours chosen to match the rendered pair. */
  'ribbon-button-themecolors': (
    <>
      <rect
        x={3}
        y={3}
        width={26}
        height={26}
        fill="#44546a"
        stroke="#262626"
        strokeWidth={2}
      />
      <rect x={16.5} y={4.5} width={12} height={12} fill="#e7e6e6" />
      <rect x={4.5} y={16.5} width={12} height={12} fill="#5b9bd5" />
      <rect x={16.5} y={16.5} width={12} height={12} fill="#ed7d31" />
    </>
  ),
  'ribbon-button-themefonts': (
    <>
      <rect
        x={3.5}
        y={3.5}
        width={25}
        height={25}
        fill={P.white}
        stroke="#262626"
        strokeWidth={2}
      />
      {g('M9 23.5 16 9l7 14.5M11.8 18.8h8.4', '#3f3f3f', 2.6)}
    </>
  ),
  'ribbon-thumbnail-page-setup': (
    <>
      {rect(8, 3, 16, 26, P.white, 1, P.gray)}
      {hair('M12 9h8M12 14h8M12 19h5', P.gray, 1.3)}
      {rect(17, 18, 10, 10, P.paleBlue, 1, P.blue)}
      {line('M19 23h6M22 20v6', P.blue, 1.5)}
    </>
  ),
  'ribbon-thumbnail-scale-to-fit': (
    <>
      {rect(4, 7, 15, 18, P.white, 1, P.gray)}
      {path('M19 12h8v14h-8z', P.paleBlue, P.blue)}
      {line('M9 21l4-4 4 4M13 17v8', P.green, 1.8)}
    </>
  ),
  'ribbon-thumbnail-sheet-option': (
    <>
      {rect(4, 4, 24, 24, P.white, 1, P.gray)}
      {hair('M4 12h24M4 20h24M12 4v24M20 4v24', P.paleGray, 1.2)}
      {g('M7 7l4 4M11 7l-4 4', P.green, 1.6)}
    </>
  ),
  'ribbon-thumbnail-functions': (
    <>
      {g(GL.f, P.blue, 2.8)}
      {g('M18 18l10 12M28 18 18 30', P.blue, 2.6)}
    </>
  ),
  'ribbon-thumbnail-names': (
    <>
      {rect(4, 6, 24, 20, P.white, 1, P.gray)}
      {hair('M8 11h16M8 16h12M8 21h9', P.blue, 1.5)}
      {line('M21 19l3 3 5-6', P.green, 1.8)}
    </>
  ),
  'ribbon-thumbnail-formula-auditing': (
    <>
      {circle(16, 16, 11, P.paleBlue, P.blue, 1.6)}
      {line('M16 7v18M7 16h18', P.blue, 1.6)}
      {g('M9.5 9.5 22.5 22.5M22.5 9.5 9.5 22.5', P.white, 1.4)}
    </>
  ),
  'ribbon-thumbnail-formula-calculation': (
    <>
      {rect(9, 3, 14, 26, P.white, 1.5, P.gray)}
      {rect(11.5, 6, 9, 5, P.lightBlue, 0)}
      {dot(12.8, 15.5, 1.2, P.dark)}
      {dot(16, 15.5, 1.2, P.dark)}
      {dot(19.2, 15.5, 1.2, P.dark)}
      {dot(12.8, 19.5, 1.2, P.dark)}
      {dot(16, 19.5, 1.2, P.dark)}
      {dot(19.2, 19.5, 1.2, P.dark)}
      {dot(12.8, 23.5, 1.2, P.dark)}
      {dot(16, 23.5, 1.2, P.dark)}
      {dot(19.2, 23.5, 1.2, P.dark)}
    </>
  ),
  /* TASK 63 item 8 — Sheet Binding button (Data tab, measured): light-grey 3x3 grid with a
     filled light-blue column and a grey-handled paintbrush (blue bristles) laid across its
     lower-right corner. */
  'ribbon-button-template': (
    <>
      <rect
        x={2.7}
        y={2.7}
        width={22.7}
        height={22.7}
        fill={P.white}
        stroke={P.lightGray}
        strokeWidth={2}
      />
      {hair(
        'M9.3 2.7V25.3M18.7 2.7V25.3M2.7 9.3H25.3M2.7 16H25.3M2.7 22H25.3',
        '#c4c4c4',
        1.6,
      )}
      <rect x={9.3} y={9.3} width={9.4} height={12.7} fill={P.lightBlue} />
      {hair('M9.3 13.3H18.7M9.3 17.3H18.7', '#61a5e4', 1.3)}
      {line('M30.7 8L22 19.3', P.midGray, 3.4)}
      {path('M23.3 17.3l3.4 3-3.7 3.7-3.4-3z', P.paleGray, P.gray, 1.1)}
      {path('M13 29.3l6-8.7 5.3 4.7-4 5.3-6-1.3z', P.blue)}
    </>
  ),
  'ribbon-thumbnail-data-sources': (
    <>
      {rect(4, 6, 24, 9, P.paleBlue, 1, P.blue)}
      {rect(4, 18, 24, 9, P.paleYellow, 1, P.gold)}
      {circle(26, 24, 3, P.orange)}
    </>
  ),
  'ribbon-thumbnail-queriedAndConnections': (
    <>
      {rect(4, 6, 16, 16, P.white, 1, P.blue)}
      {hair('M4 12h16M12 6v16', P.blue, 1.2)}
      {line('M20 20l7 7M20 24h10V14', P.orange, 2)}
    </>
  ),
  'ribbon-thumbnail-sortAndFilter': (
    <>
      {hair('M4 8h16M8 14h10M12 20h5', P.dark, 2.2)}
      {path('M24 14l5 5 5-5z', P.blue)}
      {line('M29 19v9', P.blue, 2.6)}
    </>
  ),
  'ribbon-thumbnail-datatools': (
    <>
      {rect(4, 5, 24, 22, P.white, 1, P.gray)}
      {path('M8 10h6v6H8zM18 10h6v6h-6zM8 18h6v6H8z', P.paleBlue)}
      {path('M18 18h6v6h-6z', P.paleYellow)}
      {line('M22 8l4 4M26 8l-4 4', P.red, 1.8)}
    </>
  ),
  'ribbon-thumbnail-outline': (
    <>
      {hair('M4 5h24M4 16h24M4 27h24', P.dark, 1.8)}
      {rect(7, 10, 10, 12, P.paleBlue, 1, P.blue)}
      {line('M20 13l4 4 4-4', P.green, 2)}
    </>
  ),
  'ribbon-thumbnail-forecast': (
    <>
      {rect(4, 6, 24, 20, P.white, 1, P.gray)}
      {line('M8 21l5-7 4 4 7-9', P.blue, 2.4)}
      {line('M20 9h5v5', P.green, 2)}
    </>
  ),
  'ribbon-thumbnail-threaded-comments': (
    <>
      {path('M5 6h22v15H14l-6 5v-5H5z', P.white, P.gray, 1.8)}
      {hair('M10 11h12M10 16h8', P.gray, 1.4)}
    </>
  ),
  'ribbon-thumbnail-showhide': (
    <>
      {path(
        'M3 16s5-8 13-8 13 8 13 8-5 8-13 8S3 16 3 16z',
        P.white,
        P.blue,
        1.8,
      )}
      {circle(16, 16, 5, P.paleBlue, P.blue, 1.6)}
    </>
  ),
  'ribbon-thumbnail-zoom': (
    <>
      {circle(14, 14, 9, P.white, P.blue, 2)}
      {line('M21 21l8 8', P.blue, 3)}
      {line('M10 14h8M14 10v8', P.blue, 1.6)}
    </>
  ),
  'ribbon-thumbnail-viewport': (
    <>
      {rect(4, 5, 24, 22, P.white, 1, P.gray)}
      {hair('M4 13h24M13 5v22', P.blue, 2)}
      {path('M6 7h5v4H6zM15 7h11v4H15zM6 15h5v10H6z', P.paleBlue)}
    </>
  ),
  'ribbon-thumbnail-spreadsettings': (
    <>
      {rect(4, 5, 22, 20, P.white, 1, P.gray)}
      {hair('M9 11h12M9 16h8', P.gray, 1.4)}
      {path('M20 25l6 4 2-3-6-4z', P.orange)}
      {gear(25, 25, 6, P.blue)}
    </>
  ),
  'ribbon-thumbnail-sheetsettings': (
    <>
      {rect(4, 4, 24, 24, P.white, 1, P.gray)}
      {hair('M4 12h24M4 20h24M12 4v24M20 4v24', P.blue, 1.4)}
      {rect(12, 12, 8, 8, P.paleBlue)}
      {gear(25, 25, 6, P.blue)}
    </>
  ),
};
