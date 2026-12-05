import React from 'react';
import {
  outlineTable,
  groupArms,
  medallion,
  detailBars,
} from './outline-pieces.tsx';
import {
  P,
  line,
  path,
  g,
  dot,
  hair,
  circle,
  oval,
  rect,
} from './primitives.tsx';
import { table3, gear } from './composites.tsx';

export const baseOutlineViewIcons: Record<string, React.ReactNode> = {
  /* TASK 63 item 8 — Outline family (Data tab), measured glyph geometry (see note above). */
  'ribbon-button-innerGroup': (
    <>
      {outlineTable([P.blue, P.blue, P.blue])}
      {groupArms()}
      {medallion(0.5, 8.5)}
    </>
  ),
  'ribbon-button-innerUngroup': (
    <>
      {outlineTable([P.blue, P.blue, P.blue])}
      {groupArms()}
      {medallion(0.5, 8.5)}
      <rect
        x={0}
        y={10}
        width={12}
        height={12}
        fill={P.white}
        stroke={P.red}
        strokeWidth={2.8}
      />
      {line('M2.2 19.8L9.8 12.2', P.red, 2.6, 'butt')}
    </>
  ),
  'ribbon-button-subtotal': (
    <>
      {outlineTable([P.blue, P.blue, P.orange], [4, 14, 24], [10, 19.5])}
      {medallion(0.5, 0.5)}
      <rect
        x={0.5}
        y={19.5}
        width={11}
        height={11}
        fill={P.white}
        stroke={P.gray}
        strokeWidth={2.4}
      />
      {path('M6 20 11.5 25 6 30 0.5 25Z', '#3d3d3d')}
      {line('M6 22.5v5M3.5 25h5', P.white, 1.6, 'butt')}
    </>
  ),
  'ribbon-button-showdetail': (
    <>
      {line('M8 6V14M4 10H12', P.gray, 2.6, 'butt')}
      {detailBars(6)}
    </>
  ),
  'ribbon-button-hidedetail': (
    <>
      {line('M4 8H12', P.gray, 2.6, 'butt')}
      {detailBars(4)}
    </>
  ),
  'ribbon-button-whatIfAnalysis': (
    <>
      {table3(
        [
          [0, 0, P.lightBlue],
          [0, 1, P.paleBlue],
          [1, 2, P.paleBlue],
        ],
        P.gray,
        4,
        5,
        7.6,
      )}
      {g('M15 12a4.8 4.8 0 1 1 8 3.6c-1.3 1.4-3 2-3 4.4', P.blue, 2.4)}
      {dot(20, 25, 1.7, P.blue)}
    </>
  ),
  'ribbon-button-review-newThreadedComment': (
    <>
      {path('M5 6h22v15H14l-6 5v-5H5z', P.white, P.gray, 1.8)}
      {line('M16 10v8M12 14h8', P.green, 2.4)}
    </>
  ),
  'ribbon-button-review-deleteThreadedComment': (
    <>
      {path('M5 6h20v15H14l-6 5v-5H5z', P.white, P.gray, 1.8)}
      {g('M11 10.5l8 7M19 10.5l-8 7', P.red, 2)}
    </>
  ),
  'ribbon-button-review-previousThreadedComment': (
    <>
      {path('M5 6h22v15H14l-6 5v-5H5z', P.white, P.gray, 1.8)}
      {path('M19 10l-6 4 6 4z', P.blue)}
    </>
  ),
  'ribbon-button-review-nextThreadedComment': (
    <>
      {path('M5 6h22v15H14l-6 5v-5H5z', P.white, P.gray, 1.8)}
      {path('M13 10l6 4-6 4z', P.blue)}
    </>
  ),
  'ribbon-button-review-showThreadedComments': (
    <>
      {path('M5 6h22v15H14l-6 5v-5H5z', P.white, P.gray, 1.8)}
      {hair('M10 11h12M10 16h8', P.gray, 1.4)}
    </>
  ),
  'ribbon-button-zoom': (
    <>
      {circle(14, 14, 9, P.white, P.blue, 2)}
      {line('M21 21l8 8', P.blue, 3)}
    </>
  ),
  /* TASK 63 item 8 — Zoom "100%" (View tab): a solid grey page with a folded upper-right
     corner, a dashed frame continuing to the right, a blue arrow feeding into a blue
     "100" tile overlapping the page's lower-right corner. */
  'ribbon-button-zoomdefault': (
    <>
      <path
        d="M20.7 18.7V7.3l-6-6H2.7v24.6"
        fill="none"
        stroke={P.gray}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <path
        d="M14.7 1.3v4.7h6"
        fill="none"
        stroke={P.gray}
        strokeWidth={1.6}
        strokeLinejoin="round"
      />
      <path
        d="M19.3 1.3h9.4M28.7 4.7V19.3"
        fill="none"
        stroke={P.lightGray}
        strokeWidth={1.8}
        strokeDasharray="3 2.5"
        strokeLinecap="butt"
      />
      {line('M18.5 13.3H23', P.blue, 2)}
      {path('M22.5 10.5 26.5 13.3 22.5 16.1z', P.blue)}
      {hair('M25 15.5v3.8', P.gray, 1.8)}
      <rect
        x={14}
        y={19.3}
        width={13.3}
        height={7.3}
        rx={1}
        fill={P.blue}
        stroke={P.midBlue}
        strokeWidth={1.4}
      />
      {line('M17.5 21.6l1.3-1v4.3', P.white, 1.2)}
      {oval(21.9, 24.1, 1.4, 2, P.white, 1.2)}
      {oval(25.1, 24.1, 1.4, 2, P.white, 1.2)}
    </>
  ),
  'ribbon-button-zoomtoselection': (
    <>
      {table3(
        [
          [1, 0, P.lightBlue],
          [1, 1, P.paleBlue],
          [2, 1, P.paleBlue],
        ],
        P.gray,
        4,
        4,
        8,
      )}
      {circle(21, 21, 6, 'rgba(255,255,255,0)', P.blue, 2)}
      {line('M25.4 25.4l4.6 4.6', P.blue, 2.4)}
    </>
  ),
  'ribbon-button-freezepane': (
    <>
      {rect(4, 4, 24, 24, P.white, 1, P.gray)}
      {rect(4, 4, 24, 8, P.paleBlue)}
      {rect(4, 12, 8, 16, P.paleBlue)}
      {line('M4 12h24M12 4v24', P.blue, 2)}
    </>
  ),
  'ribbon-button-unfreezepane': (
    <>
      {rect(4, 5, 24, 22, P.white, 1, P.gray)}
      {hair('M4 12h24M12 5v22', P.blue, 2)}
      {g('M16 16l8 8M24 16l-8 8', P.red, 2)}
    </>
  ),
  'gc-designer-selection-pane-ribbon': (
    <>
      {rect(4, 5, 24, 22, P.white, 1, P.gray)}
      {rect(7, 8, 7, 16, P.paleBlue, 1, P.blue)}
      {hair('M17 10h8M17 15h6M17 20h8', P.gray, 1.4)}
    </>
  ),
  /* TASK 63 item 8 — Command Palette (View tab): white tile outlined in grey holding a blue
     "> _" prompt, with a blue magnifier over its upper-right corner (white fill masks the
     tile edge; a faint dashed halo surrounds the lens). */
  'ribbon-button-command-palette': (
    <>
      <rect
        x={5}
        y={7}
        width={20}
        height={17}
        rx={1.5}
        fill={P.white}
        stroke={P.gray}
        strokeWidth={1.6}
      />
      {line('M9 12l3.2 2.8-3.2 2.8', P.blue, 2)}
      {hair('M12.5 19.5H20.5', P.blue, 1.8)}
      <circle
        cx={21.5}
        cy={7.5}
        r={5.6}
        fill="none"
        stroke={P.paleGray}
        strokeWidth={1.2}
        strokeDasharray="2 2"
      />
      {line('M24.3 10.6l3 3', P.blue, 2)}
      {circle(21.5, 7.5, 3.9, P.white, P.blue, 1.8)}
    </>
  ),
  'ribbon-button-spreadgeneral': (
    <>
      {rect(6, 4, 20, 24, P.white, 1, P.gray)}
      {hair('M10 11h12M10 16h8', P.gray, 1.4)}
      {path('M19 24l7 4 1.5-2.5-7-4z', P.orange)}
      {gear(25, 25, 6, P.blue)}
    </>
  ),
  'ribbon-button-scrollbars': (
    <>
      {rect(4, 5, 22, 20, P.white, 1, P.gray)}
      {rect(19, 7, 5, 16, P.paleGray)}
      {rect(20, 10, 3, 6, P.blue, 0.5)}
      {hair('M8 10h7M8 14h7', P.gray, 1.2)}
      {gear(24, 24, 6, P.blue)}
    </>
  ),
  'ribbon-button-calculation': (
    <>
      {rect(9, 3, 14, 26, P.white, 1.5, P.gray)}
      {rect(11.5, 6, 9, 5, P.blue, 0)}
      {dot(12.8, 15.5, 1.1, P.dark)}
      {dot(16, 15.5, 1.1, P.dark)}
      {dot(19.2, 15.5, 1.1, P.dark)}
      {dot(12.8, 19.5, 1.1, P.dark)}
      {dot(16, 19.5, 1.1, P.dark)}
      {dot(19.2, 19.5, 1.1, P.dark)}
      {dot(12.8, 23.5, 1.1, P.dark)}
      {dot(16, 23.5, 1.1, P.dark)}
      {dot(19.2, 23.5, 1.1, P.dark)}
      {gear(25, 25, 6, P.blue)}
    </>
  ),
  'ribbon-button-tabstrip': (
    <>
      {rect(4, 5, 24, 22, P.white, 1, P.gray)}
      {rect(4, 21, 24, 6, P.paleBlue)}
      {rect(7, 23, 5, 2.5, P.blue)}
      {rect(14, 23, 5, 2.5, P.paleGray)}
      {gear(25, 25, 6, P.blue)}
    </>
  ),
  'ribbon-button-sheetgeneral': (
    <>
      {rect(4, 4, 24, 24, P.white, 1, P.gray)}
      {hair('M4 12h24M4 20h24M12 4v24M20 4v24', P.gray, 1.2)}
      {gear(25, 25, 6, P.blue)}
    </>
  ),
  'ribbon-button-gridlines': (
    <>
      {rect(4, 5, 24, 22, P.white, 1, P.gray)}
      {hair('M4 12h24M4 19h24M12 5v22M20 5v22', P.gray, 1.2)}
      {gear(25, 25, 6, P.blue)}
    </>
  ),
  'ribbon-button-headers': (
    <>
      {rect(4, 5, 24, 22, P.white, 1, P.gray)}
      {rect(4, 5, 24, 5, P.yellow)}
      {rect(4, 10, 5, 17, P.yellow)}
      {hair('M12 15h14M12 20h10', P.gray, 1.3)}
      {gear(25, 25, 6, P.blue)}
    </>
  ),
  'ribbon-button-print-titles': (
    <>
      {rect(6, 6, 18, 16, P.white, 1, P.gray)}
      {rect(6, 6, 18, 4, P.paleRed, 0, P.red)}
      {hair('M12 6v16M18 6v16M6 14h18', P.gray, 1)}
      {path('M19 22h6l2 6h-10z', P.midGray)}
      {rect(17, 20, 10, 3, P.paleGray, 0.5, P.gray)}
    </>
  ),
  'ribbon-button-page-setup-background': (
    <>
      {rect(4, 5, 24, 22, P.white, 1, P.gray)}
      {path('M6 24l7-10 5 5.5 4-4.5 6 9z', P.lightBlue)}
      {dot(21, 10, 3, P.orange)}
    </>
  ),
};
