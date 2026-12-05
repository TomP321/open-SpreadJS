import React from 'react';
import {
  P,
  hair,
  line,
  rect,
  path,
  g,
  GL,
  circle,
  dot,
} from './primitives.tsx';

export const baseCellsIcons: Record<string, React.ReactNode> = {
  /* Insert Cells (TASK 150 redraw, official 23x19 px): grey 2-cell row on top, a mid-blue row
     (two cells) on the second line entered by a solid orange left arrow, grey 2x2 grid below. */
  'ribbon-button-insert': (
    <>
      <rect
        x={4.5}
        y={1.5}
        width={16}
        height={7}
        fill={P.white}
        stroke="#767676"
        strokeWidth={1.5}
      />
      {hair('M12.5 1.5v7', '#a6a6a6', 1.2)}
      <path d="M1.5 16L9.5 10.8v3.2h3.8v4H9.5v3.2Z" fill={P.orange} />
      <rect
        x={13.2}
        y={11.6}
        width={17.3}
        height={8.8}
        fill={P.midBlue}
        stroke={P.blue}
        strokeWidth={1.5}
      />
      {hair('M21.85 11.6v8.8', P.blue, 1.3)}
      <rect
        x={4.5}
        y={23.5}
        width={16}
        height={7.2}
        fill={P.white}
        stroke="#767676"
        strokeWidth={1.5}
      />
      {hair('M12.5 23.5v7.2M4.5 27.1h16', '#a6a6a6', 1.2)}
    </>
  ),
  /* Delete Cells (TASK 150 redraw, official 19x19 px): grey 2-cell row, dashed placeholder row
     with one blue cell and a big orange X, grey 2x2 grid below. */
  'ribbon-button-delete': (
    <>
      <rect
        x={4.5}
        y={1.5}
        width={16}
        height={7}
        fill={P.white}
        stroke="#767676"
        strokeWidth={1.5}
      />
      {hair('M12.5 1.5v7', '#a6a6a6', 1.2)}
      <rect
        x={2.5}
        y={11.6}
        width={17.4}
        height={8.8}
        fill={P.white}
        stroke="#767676"
        strokeWidth={1.5}
        strokeDasharray="3 2.4"
      />
      <rect
        x={12.1}
        y={11.6}
        width={7.8}
        height={8.8}
        fill={P.midBlue}
        stroke={P.blue}
        strokeWidth={1.5}
      />
      {line('M20 11.5 30 21.5', P.orange, 3.6, 'butt')}
      {line('M30 11.5 20 21.5', P.orange, 3.6, 'butt')}
      <rect
        x={4.5}
        y={23.5}
        width={16}
        height={7.2}
        fill={P.white}
        stroke="#767676"
        strokeWidth={1.5}
      />
      {hair('M12.5 23.5v7.2M4.5 27.1h16', '#a6a6a6', 1.2)}
    </>
  ),
  /* Format Cells (TASK 150 redraw, official 21x21 px): grey 3x3 grid with one mid-blue cell,
     an orange end-tick double arrow measuring the top edge and a small corner handle tab. */
  'ribbon-button-format': (
    <>
      {line('M6 4.5h20', P.orange, 2, 'butt')}
      <path d="M6 4.5L10.5 1V8Z" fill={P.orange} />
      <path d="M26 4.5L21.5 1V8Z" fill={P.orange} />
      {hair('M4 1.5v6.5M28 1.5v6.5', P.orange, 1.8)}
      <rect
        x={2.5}
        y={10.5}
        width={27}
        height={19}
        fill={P.white}
        stroke="#767676"
        strokeWidth={1.6}
      />
      {hair(
        'M11.5 10.5v19M20.5 10.5v19M2.5 16.8h27M2.5 23.1h27',
        '#a6a6a6',
        1.2,
      )}
      <rect x={11.5} y={16.8} width={9} height={6.3} fill={P.midBlue} />
      <path
        d="M3 29.8h8l1.6 2H4.6Z"
        fill="#c4c4c4"
        stroke="#767676"
        strokeWidth={1}
      />
    </>
  ),
  'ribbon-button-formatting-cell': (
    <>
      {rect(4, 6, 24, 21, P.white, 1, P.gray)}
      {rect(4, 6, 24, 5, P.midBlue)}
      {hair('M4 16h24M12 11v16M20 11v16', P.lightGray, 1.2)}
      {rect(12, 16, 8, 5, P.lightBlue, 0)}
    </>
  ),
  /* Collapsed "Editing" group (TASK 104): the trial's thumbnail is the Fill box without the
     dark bottom bar — white box, grey frame, heavy dark top bar, big orange down arrow. */
  'ribbon-thumbnail-editing': (
    <>
      {rect(5, 4, 22, 24, P.white, 0.5, P.lightGray)}
      {rect(5, 4, 22, 6, '#595959', 0.5)}
      {path('M13 11.5h6V18h4l-7 6.5L9 18h4z', '#e2703a')}
    </>
  ),
  /* Sum (TASK 55 pair check): solid blue block with a bold white sigma (own geometry). */
  /* TASK 63 item 8 — AutoSum: the trial draws a bare blue Sigma (serifs at the bar ends,
     the vertex mid-height), ~3.5 px thick, filling the 24 px button. */
  'ribbon-button-autosum': (
    <>
      <path
        d="M25.5 11.5V6.5H8l9 9.5-9 9.5h17.5v-5"
        fill="none"
        stroke={P.blue}
        strokeWidth={4.5}
        strokeLinecap="butt"
        strokeLinejoin="miter"
      />
    </>
  ),
  /* Editing group "Fill" (TASK 150 redraw, official 16x16 px): full-box cell frame in #767676
     with a heavy top bar and a big solid orange down arrow centred in the white field. */
  'ribbon-button-edit-fill': (
    <>
      <rect
        x={1}
        y={1.6}
        width={30}
        height={28.8}
        fill={P.white}
        stroke="#767676"
        strokeWidth={2.2}
      />
      <rect x={2.1} y={2.7} width={27.8} height={6} fill="#767676" />
      <path d="M12.8 11h6.4v8.4h4.6L16 27.4 8.2 19.4h4.6Z" fill="#f07050" />
    </>
  ),
  /* "Clear" (TASK 150 redraw, official 14x14 px): flat single-tone salmon eraser (#ef8f89) — one
     rounded body with a shallow groove near the worn front edge, tilted ~40°, no outlines. */
  'ribbon-button-edit-clear': (
    <g transform="rotate(-40 16 16)">
      <rect x={2.5} y={9} width={7} height={14} rx={2.2} fill="#ef8f89" />
      <rect x={10.8} y={9} width={18.7} height={14} rx={2.4} fill="#ef8f89" />
    </g>
  ),
  /* "Sort & Filter": blue A over gold Z on the left, solid blue funnel on the right. */
  'ribbon-button-sortfilter': (
    <>
      <g transform="translate(0.5 0.5) scale(0.8)">{g(GL.A, P.blue, 3)}</g>
      <g transform="translate(0.5 12.8) scale(0.8)">{g(GL.Z, P.gold, 3)}</g>
      {path('M17 4h13l-6 8.6v4.4l-5 5v-9.4z', P.blue)}
    </>
  ),
  /* "Find": plain light-blue outlined magnifier, no fill (TASK 55 pair check). */
  'ribbon-button-find': (
    <>
      {circle(13, 13, 7.5, 'none', '#4a90d9', 2.4)}
      {line('M18.6 18.6 26 26', '#4a90d9', 3)}
    </>
  ),
  'ribbon-button-more': (
    <>
      {dot(6, 16, 2.2, P.gray)}
      {dot(16, 16, 2.2, P.gray)}
      {dot(26, 16, 2.2, P.gray)}
    </>
  ),
};
