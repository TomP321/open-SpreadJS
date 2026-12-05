import React from 'react';
import { T69, gear69, l69 } from './tab-pieces.tsx';

/* --- Pivot contextual tabs -------------------------------------------------------------
   TASK 69 r4 (re-measured with .probe/t69/cmap_ctx.py colour maps + per-icon pairs):
   the Analyze "pivot document" motif (move / clear / fields-items-sets / options /
   field-setting): full-box sheet with a #666 frame holding three header blocks — a small
   square top-left, a long bar top-right, a column bar below the square — each a pale
   #c8c8c8 fill with a thin #7f7f7f outline. The 24px variant fits a margin; the 16px
   variant fills the whole box. */
const pbar69 = (
  x: number,
  y: number,
  w: number,
  h: number,
): React.ReactElement => (
  <rect
    x={x}
    y={y}
    width={w}
    height={h}
    fill="#c8c8c8"
    stroke="#7f7f7f"
    strokeWidth={1.1}
  />
);

export const pivotDoc69 = (): React.ReactElement => (
  <>
    <rect
      x={3}
      y={3}
      width={24}
      height={26}
      fill={T69.white}
      stroke={T69.ink}
      strokeWidth={1.4}
    />
    {pbar69(5.5, 5, 4.5, 4.5)}
    {pbar69(13, 5, 12.5, 4.5)}
    {pbar69(5.5, 12.5, 4.5, 12.5)}
  </>
);

export function registerPivotAnalyze(
  icons: Record<string, React.ReactNode>,
): void {
  const pivotDoc16 = (): React.ReactElement => (
    <>
      <rect
        x={1.2}
        y={4.4}
        width={29.6}
        height={26.6}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.7}
      />
      {pbar69(4.4, 6.4, 5.6, 5.6)}
      {pbar69(12.4, 6.4, 15.6, 5.6)}
      {pbar69(4.4, 13, 5.6, 15.4)}
    </>
  );
  icons['ribbon-button-pivot-table-analyze-options'] = (
    <>
      {pivotDoc16()}
      <rect
        x={14.6}
        y={16.2}
        width={16.2}
        height={14.8}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.7}
      />
      {[
        [17.6, 19],
        [23.4, 19],
        [17.6, 25],
        [23.4, 25],
      ].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width={4.4} height={4.4} fill={T69.blue} />
      ))}
    </>
  );
  icons['ribbon-button-pivot-table-field-setting'] = (
    <>
      {pivotDoc16()}
      {gear69(22.5, 22.5, 8.6, '#a8cbf2', '#5b96cf', 1.2)}
    </>
  );
  icons['ribbon-button-pivot-table-expand-field'] = (
    <>
      {l69('M13 8H27M13 16H27M13 24H27', '#b1b1b1', 2.2)}
      {l69('M6 8V16M2 12H10', '#7fd49a', 2.6)}
    </>
  );
  icons['ribbon-button-pivot-table-collapse-field'] = (
    <>
      {l69('M13 8H27M13 16H27M13 24H27', '#b1b1b1', 2.2)}
      {l69('M2 12H10', '#e59187', 2.6)}
    </>
  );
  icons['ribbon-button-pivot-table-filter-connections'] = (
    <>
      <rect
        x={3}
        y={3.5}
        width={24}
        height={21}
        fill={T69.white}
        stroke="#b0b0b0"
        strokeWidth={1.3}
      />
      {l69(
        'M3 10.5H27M3 17.5H27M9.5 3.5V24.5M15.5 3.5V24.5M21.5 3.5V24.5',
        '#d4d4d4',
        1.15,
      )}
      <circle cx={23.5} cy={22} r={10} fill={T69.white} />
      {gear69(23.5, 22, 7.4, '#a8cbf2', '#7fb3e0', 1.1)}
    </>
  );
  icons['ribbon-button-pivot-table-group-selection'] = (
    <>
      {l69('M2 15.5H22', '#81befc', 3)}
      <path
        d="M18 10.5L25.5 15.5 18 20.5"
        fill="none"
        stroke="#81befc"
        strokeWidth={2.6}
        strokeLinejoin="miter"
      />
    </>
  );
  icons['ribbon-button-pivot-table-ungroup'] = (
    <>
      <rect
        x={8}
        y={8.5}
        width={7.5}
        height={21.5}
        fill={T69.white}
        stroke="#a6a6a6"
        strokeWidth={1.6}
      />
      <rect
        x={17}
        y={8.5}
        width={13.5}
        height={21.5}
        fill={T69.white}
        stroke="#a6a6a6"
        strokeWidth={1.6}
      />
      {l69('M17 13.5H30.5M17 21.5H30.5', '#a6a6a6', 1.5)}
      <rect
        x={1.5}
        y={11.5}
        width={11}
        height={11}
        rx={1.2}
        fill={T69.white}
        stroke="#e8907f"
        strokeWidth={2}
      />
      {l69('M3.8 20.2L10.2 13.8', '#e8907f', 2)}
    </>
  );
  icons['ribbon-button-pivot-table-group-field'] = (
    <>
      <rect
        x={1.5}
        y={5}
        width={29}
        height={25.5}
        fill={T69.white}
        stroke="#bdbdbd"
        strokeWidth={2}
      />
      {l69('M7 1.5V6M23 1.5V6', '#8c8c8c', 1.8)}
      {l69('M1.5 11H30.5', '#bdbdbd', 1.5)}
      {l69('M10.5 14.5H20L14.8 28', '#8c8c8c', 2.4)}
    </>
  );
  icons['ribbon-button-pivot-table-refresh'] = (
    <>
      <path
        d="M3.5 28.5V2.5H14L21 9.5V28.5Z"
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.35}
        strokeLinejoin="miter"
      />
      {l69('M14 2.5V9.5H21', T69.ink, 1.35)}
      {l69('M12.6 17.6a5.6 5.6 0 0 1 9.6-1', T69.green, 1.9)}
      {l69('M22.4 22.4a5.6 5.6 0 0 1-9.6 1', T69.green, 1.9)}
      <path d="M22.9 14.8l0.9 3.6-3.6 0.7Z" fill={T69.green} />
      <path d="M12.1 25.2l-0.9-3.6 3.6-0.7Z" fill={T69.green} />
    </>
  );
}
