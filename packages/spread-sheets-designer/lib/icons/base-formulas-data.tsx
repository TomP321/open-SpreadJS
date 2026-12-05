import React from 'react';
import {
  g,
  GL,
  P,
  rect,
  hair,
  circle,
  path,
  oval,
  dot,
  line,
} from './primitives.tsx';
import { keys3x3 } from './clipboard-badges.tsx';

export const baseFormulasDataIcons: Record<string, React.ReactNode> = {
  /* --- Functions library: white "booklet" with a coloured symbol -------- */
  'ribbon-button-insertfunction': (
    <>
      {g(GL.f, P.blue, 2.6)}
      {g('M17 17l11 12M28 17 17 29', P.blue, 2.6)}
    </>
  ),
  // Data Binding gallery (TASK 51; labels from the trial UI, drawings our own).
  'ribbon-button-load-schema': (
    <>
      {rect(7, 3, 17, 22, P.white, 1, P.gray)}
      {hair('M10 9h11M10 13h11M10 17h8', P.lightGray, 1.6)}
      {g('M16 12v12M12 20.5l4 4 4-4', P.green, 2.2)}
    </>
  ),
  'ribbon-button-save-schema': (
    <>
      {rect(7, 3, 17, 22, P.white, 1, P.gray)}
      {hair('M10 9h11M10 13h11M10 17h8', P.lightGray, 1.6)}
      {g('M16 26V13M12 16.5l4-4 4 4', P.blue, 2.2)}
    </>
  ),
  'ribbon-button-clear-bindingpath': (
    <>
      {rect(7, 3, 17, 22, P.white, 1, P.gray)}
      {hair('M10 10h11M10 15h7', P.lightGray, 1.6)}
      {g('M2 16c0-2 2-2 4-2M26 16c0 2-2 2-4 2', P.gray, 1.8)}
      {g('M19 19l9 9M28 19l-9 9', P.red, 2.6)}
    </>
  ),
  'ribbon-button-bind-datamanager': (
    <>
      {rect(4, 8, 17, 13, P.white, 1, P.blue)}
      {hair('M4 13h17M4 17h17M10 8v13', P.blue, 1.2)}
      {g('M26 26v-9M22.5 20l3.5-3.5 3.5 3.5', P.green, 2)}
    </>
  ),
  // Picture placement menu (trial: blue picture tile; arrow points in for "Place in Cells", hovers above for "over").
  'ribbon-button-place-in-cells': (
    <>
      {rect(4, 8, 19, 15, P.white, 1, P.blue)}
      {circle(9, 13, 1.8, P.blue)}
      {path('M5 21l5-5 4 4 3-3 5 4z', P.paleBlue, P.blue, 1)}
      {g('M26 4v12M22.5 12.5 26 16l3.5-3.5', P.green, 2)}
    </>
  ),
  'ribbon-button-place-over-cells': (
    <>
      {rect(4, 8, 19, 15, P.white, 1, P.blue)}
      {circle(9, 13, 1.8, P.blue)}
      {path('M5 21l5-5 4 4 3-3 5 4z', P.paleBlue, P.blue, 1)}
      {g('M26 14V3M22.5 6.5 26 3l3.5 3.5', P.green, 2)}
    </>
  ),
  'ribbon-button-financialfunction': (
    <>
      {rect(6, 4, 20, 25, P.white, 1.5, P.dark)}
      {oval(16, 13, 6, 2.6, P.green, 1.8)}
      {g('M10 13v8a6 2.6 0 0 0 12 0v-8', P.green, 1.8)}
      {hair('M10 16.5a6 2.6 0 0 0 12 0M10 20a6 2.6 0 0 0 12 0', P.green, 1.3)}
    </>
  ),
  'ribbon-button-logicalfunction': (
    <>
      {rect(6, 4, 20, 25, P.white, 1.5, P.dark)}
      {g(GL.qm, P.purple, 2.6)}
      {dot(16, 26, 1.7, P.purple)}
    </>
  ),
  'ribbon-button-textfunction': (
    <>
      {rect(6, 4, 20, 25, P.white, 1.5, P.dark)}
      <g transform="translate(7 10) scale(0.85)">{g(GL.A, P.blue, 3)}</g>
    </>
  ),
  'ribbon-button-datetimefunction': (
    <>
      {rect(6, 4, 20, 25, P.white, 1.5, P.dark)}
      {circle(16, 17, 7, P.white, P.red, 1.8)}
      {line('M16 17V12.5M16 17l3.4 2.2', P.red, 1.6)}
    </>
  ),
  'ribbon-button-lookupreferencefunction': (
    <>
      {rect(6, 4, 20, 25, P.white, 1.5, P.dark)}
      {circle(14.5, 15.5, 5.5, P.white, P.blue, 1.8)}
      {line('M18.8 19.8l5 5', P.blue, 2.2)}
    </>
  ),
  'ribbon-button-mathtrigfunction': (
    <>
      {rect(6, 4, 20, 25, P.white, 1.5, P.dark)}
      {oval(16, 17, 5.4, 7.4, P.green, 1.8)}
      {hair('M10.6 17h10.8', P.green, 1.8)}
    </>
  ),
  'ribbon-button-morefunction': (
    <>
      {rect(6, 4, 20, 25, P.white, 1.5, P.dark)}
      {dot(11, 17, 1.8, P.red)}
      {dot(16, 17, 1.8, P.red)}
      {dot(21, 17, 1.8, P.red)}
    </>
  ),
  'ribbon-button-namemanager': (
    <>
      {path('M6 14h20l-2 14H8z', P.white, P.dark, 1.6)}
      {path('M10 14 13 5h8l2 9z', P.paleBlue, P.blue, 1.4)}
      {rect(16, 8, 7, 6, P.midBlue)}
    </>
  ),
  /* TASK 63 item 8 — Show Formulas: trial glyph = a grey right-triangle "flag" outline
     (top edge + left edge + hypotenuse) with a small blue cursive "fx" at its lower right. */
  'ribbon-show-formulas': (
    <>
      <path
        d="M3 3.5h18L3 21.5z"
        fill="none"
        stroke={P.gray}
        strokeWidth={2.6}
        strokeLinejoin="round"
      />
      {g(
        'M12.5 8.5c.8-1.7 3-2.4 3.9-.6.8 1.7-1 3.4-2.5 5.3-1.4 1.8-2.4 3.3-2.9 5.4',
        P.blue,
        2,
      )}
      {g('M9.5 11h8', P.blue, 2)}
      {g('M15 12l4.5 4.5M19.5 12 15 16.5', P.blue, 2)}
    </>
  ),
  'gc-formula-editor-panel-ribbon-show': (
    <>
      {rect(4, 5, 24, 22, P.white, 1, P.blue)}
      {hair('M8 11h16M8 16h11M8 21h13', P.lightBlue, 2)}
    </>
  ),
  /* TASK 63 item 8 — Calculate Now / Calculate Sheet (measured): a thick grey calculator
     with a blue display carrying a lighter highlight and 3x3 solid grey keys; Calculate
     Sheet is a 3x3 grey grid sheet (folded lower-left corner) with the calculator at its
     lower-right. */
  'ribbon-button-calculateNow': (
    <>
      <rect
        x={4}
        y={1}
        width={26}
        height={28}
        rx={1}
        fill={P.white}
        stroke={P.gray}
        strokeWidth={2.6}
      />
      {rect(6, 4, 18, 5, P.blue, 0)}
      {rect(8, 5.5, 14, 2, P.midBlue, 0)}
      {keys3x3(8, 12, 6, 4, P.gray)}
    </>
  ),
  'ribbon-button-calculateSheet': (
    <>
      <rect
        x={0}
        y={0}
        width={28}
        height={22}
        rx={1}
        fill={P.white}
        stroke={P.gray}
        strokeWidth={2.2}
      />
      {hair('M10 1v20M18 1v20M1 8h26M1 15h26', P.paleGray, 1.6)}
      <path
        d="M0 22v-6l6 6z"
        fill={P.white}
        stroke={P.gray}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <rect
        x={18}
        y={10}
        width={13}
        height={17}
        rx={1}
        fill={P.white}
        stroke={P.gray}
        strokeWidth={2}
      />
      {rect(21, 13, 7, 3, P.blue, 0)}
      {keys3x3(20.5, 18.5, 3.8, 2, P.gray)}
    </>
  ),
  'ribbon-button-editLinks': (
    <>
      {rect(7, 3, 18, 26, P.white, 1, P.gray)}
      {g('M12 17a4 4 0 0 1 4-5.4l1.6.4', P.blue, 2)}
      {g('M20 17.6a4 4 0 0 1-4 5.4l-1.6-.4', P.blue, 2)}
      {line('M13.5 19.5l6-2.6', P.blue, 2)}
    </>
  ),
  'ribbon-button-sortAZ': (
    <>
      <g transform="translate(3 2) scale(0.72)">{g(GL.A, P.blue, 3)}</g>
      <g transform="translate(3 14) scale(0.72)">{g(GL.Z, P.red, 3)}</g>
      {g('M26 6v18M21.5 20 26 25l4.5-5', P.dark, 2.2)}
    </>
  ),
  'ribbon-button-sortZA': (
    <>
      <g transform="translate(3 2) scale(0.72)">{g(GL.Z, P.red, 3)}</g>
      <g transform="translate(3 14) scale(0.72)">{g(GL.A, P.blue, 3)}</g>
      {g('M26 6v18M21.5 20 26 25l4.5-5', P.dark, 2.2)}
    </>
  ),
  'ribbon-button-sort': (
    <>
      {rect(4, 6, 20, 21, P.white, 1, P.gray)}
      {rect(4, 6, 10, 10.5, P.blue)}
      {rect(14, 6, 10, 10.5, P.paleBlue)}
      {rect(4, 16.5, 10, 10.5, P.paleYellow)}
      {rect(14, 16.5, 10, 10.5, P.paleOrange)}
      <g transform="translate(6 6) scale(0.62)">{g(GL.A, P.white, 4)}</g>
      <g transform="translate(16 6) scale(0.62)">{g(GL.A, P.blue, 4)}</g>
      <g transform="translate(6 16) scale(0.62)">{g(GL.Z, P.gold, 4)}</g>
      <g transform="translate(16 16) scale(0.62)">{g(GL.Z, P.orange, 4)}</g>
      {g('M27 8v16M23 20.5 27 25l4-4.5', P.dark, 2)}
    </>
  ),
  'ribbon-button-filter': <>{path('M4 5h24L19 18v9l-6 3V18z', P.blue)}</>,
  'ribbon-button-clearfilter': (
    <>
      {path('M4 6h20l-7 9v7l-5 3v-10z', P.lightBlue, P.blue, 1.5)}
      {g('M21 21l9 9M30 21l-9 9', P.orange, 2.4)}
    </>
  ),
  'ribbon-button-reapplyfilter': (
    <>
      {path('M4 6h22l-8 10v8l-5 3V16z', P.midBlue, P.blue, 1.2)}
      {g('M25 18a7 7 0 1 1-2-5M25 9v5h-5', P.orange, 2)}
    </>
  ),
  'ribbon-button-textToColumn': (
    <>
      {rect(18, 5, 10, 22, P.white, 1, P.gray)}
      {hair('M18 12h10M18 19h10', P.gray, 1.1)}
      {hair('M4 8h10M4 14h8M4 20h10', P.dark, 1.8)}
      {g('M13 16h6M16 12l4 4-4 4', P.blue, 1.8)}
    </>
  ),
  'ribbon-button-remove-duplicates': (
    <>
      {rect(4, 5, 13, 22, P.white, 1, P.blue)}
      {rect(4, 5, 13, 5, P.blue)}
      {rect(14, 5, 13, 22, P.white, 1, P.blue)}
      {rect(14, 5, 13, 5, P.blue)}
      {g('M17 16l8 8M25 16l-8 8', P.red, 2.2)}
    </>
  ),
  'gc-ribbon-control-dropdown-datavalidationsmall': (
    <>
      {rect(4, 5, 24, 22, P.white, 1, P.gray)}
      {g('M9 16l4 4 8-9', P.green, 2.6)}
    </>
  ),
};
