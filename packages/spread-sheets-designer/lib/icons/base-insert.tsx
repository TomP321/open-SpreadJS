import React from 'react';
import { P, hair, line, rect, g, GL, circle, path } from './primitives.tsx';

export const baseInsertIcons: Record<string, React.ReactNode> = {
  /* TASK 63 item 8 — Scale-to-fit labels (Page Layout): grey row-table bracket plus a blue
     double-headed arrow toward the fitted dimension (measured from the reference strip). */
  'ribbon-button-scale-to-fit-page-width-text': (
    <>
      <rect
        x={10.7}
        y={5.3}
        width={20}
        height={6.7}
        fill={P.white}
        stroke={P.gray}
        strokeWidth={2}
      />
      {hair('M10.7 14.7v2.6M30.7 14.7v2.6', P.gray, 2)}
      {line('M10.7 22.7H18.7M22.7 22.7H30.7', P.blue, 2)}
      {line('M13.3 20l-2.6 2.7 2.6 2.7M28 20l2.7 2.7-2.7 2.7', P.blue, 2)}
    </>
  ),
  'ribbon-button-scale-to-fit-page-height-text': (
    <>
      <rect
        x={24}
        y={5.3}
        width={6.7}
        height={20}
        fill={P.white}
        stroke={P.gray}
        strokeWidth={2}
      />
      {hair('M18.7 5.3h2.6M18.7 25.3h2.6', P.gray, 2)}
      {line('M13.3 6.7V24', P.blue, 2)}
      {line('M10.7 8l2.6-2.7 2.6 2.7M10.7 22.7l2.6 2.6 2.6-2.6', P.blue, 2)}
    </>
  ),
  'ribbon-button-scale-to-fit-scale-text': (
    <>
      <path
        d="M24 6.7H30.7V26.7H10.7V20"
        fill="none"
        stroke={P.lightGray}
        strokeWidth={2}
        strokeLinecap="butt"
      />
      <path
        d="M21.3 12V6.7H10.7V17.3H16"
        fill="none"
        stroke={P.gray}
        strokeWidth={2}
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
      {line('M21.3 17.3l5.4 5.4', P.blue, 2.2)}
      {hair('M18.7 14.7H24M18.7 14.7V20', P.blue, 2.2)}
    </>
  ),
  'ribbon-button-checkbox-cell-type': (
    <>
      {rect(8, 8, 16, 16, P.white, 2, P.gray)}
      {g('M11.5 16l3.5 4 6-8', P.blue, 2.6)}
    </>
  ),
  'ribbon-button-hyperlink': (
    <>
      {line('M13 18a6 6 0 0 1 0-8l3-3a6 6 0 0 1 9 9l-2 2', P.blue, 2.2)}
      {line('M19 14a6 6 0 0 1 0 9l-3 3a6 6 0 0 1-9-9l2-2', P.blue, 2.2)}
    </>
  ),
  'ribbon-button-insert-textBox': (
    <>
      {rect(5, 7, 22, 18, P.white, 1, P.gray)}
      {g(GL.A, P.blue, 2.6)}
    </>
  ),
  'ribbon-button-chart': (
    <>
      {rect(4, 13, 7, 16, P.blue, 0)}
      {rect(13, 5, 7, 24, P.yellow, 0)}
      {rect(22, 9, 7, 20, P.red, 0)}
    </>
  ),
  /* TASK 63 item 8 — Barcode (Insert tab): the trial shows a QR-style glyph — three finder
     squares (top-left, top-right, bottom-left) with filled centers, plus scattered modules
     and a dashed column (our own module arrangement, measured box positions). */
  'ribbon-button-barcode': (
    <>
      <rect
        x={2.7}
        y={2.7}
        width={9.3}
        height={9.3}
        fill={P.white}
        stroke={P.gray}
        strokeWidth={1.8}
      />
      <rect x={5.3} y={5.3} width={4} height={4} fill={P.midGray} />
      <rect
        x={18.7}
        y={2.7}
        width={8.7}
        height={9.3}
        fill={P.white}
        stroke={P.gray}
        strokeWidth={1.8}
      />
      <rect x={21.3} y={5.3} width={3.3} height={3.3} fill={P.midGray} />
      <rect
        x={2.7}
        y={14.7}
        width={9.3}
        height={9.3}
        fill={P.white}
        stroke={P.gray}
        strokeWidth={1.8}
      />
      <rect x={5.3} y={17.3} width={4} height={4} fill={P.midGray} />
      <path
        d="M14.7 2.7V26"
        fill="none"
        stroke={P.lightGray}
        strokeWidth={2}
        strokeDasharray="2.5 2.5"
        strokeLinecap="butt"
      />
      <path
        d="M2.7 12H26.7"
        fill="none"
        stroke={P.lightGray}
        strokeWidth={2}
        strokeDasharray="2.5 2.5"
        strokeLinecap="butt"
      />
      <rect x={12} y={15.3} width={2.7} height={2.7} fill={P.gray} />
      <rect x={18.7} y={16} width={2.7} height={2.7} fill={P.gray} />
      <rect x={24.7} y={15.3} width={2.7} height={2.7} fill={P.lightGray} />
      <rect x={16} y={19.3} width={2.7} height={2.7} fill={P.lightGray} />
      <rect x={21} y={20} width={2.7} height={2.7} fill={P.gray} />
      <rect x={25.3} y={19.3} width={2.7} height={2.7} fill={P.gray} />
      <rect x={14.7} y={23.3} width={2.7} height={2.7} fill={P.gray} />
      <rect x={19.3} y={24} width={2.7} height={2.7} fill={P.lightGray} />
      <rect x={23.3} y={23.3} width={4} height={4} fill={P.gray} />
    </>
  ),
  'ribbon-button-shapes': (
    <>
      {rect(6, 6, 12, 12, 'none', 0, P.blue)}
      {circle(21, 12, 6, 'none', P.blue, 1.8)}
      {path('M16 20 22 28l6-8z', 'none', P.blue, 1.8)}
    </>
  ),
  'ribbon-button-shape-group': (
    <>
      {rect(4, 8, 12, 10, P.paleBlue, 1, P.blue)}
      {rect(15, 15, 12, 10, P.paleYellow, 1, P.gold)}
      {hair('M3 25h26M3 3h26', P.gray, 1.2)}
    </>
  ),
};
