import React from 'react';
import { table74, arrow74, cylinder74 } from './contextual-pieces.tsx';
import { GEARBLUE, T69, l69 } from './tab-pieces.tsx';

export function registerTableDesign(
  icons: Record<string, React.ReactNode>,
): void {
  /* ---- Table Design commands ------------------------------------------------------------ */
  icons['ribbon-button-resize-table'] = (
    <>
      {table74(GEARBLUE)}
      <path
        d="M20 20L28 28M28 22.5V28H22.5"
        fill="none"
        stroke={T69.orange}
        strokeWidth={2.2}
        strokeLinecap="butt"
      />
    </>
  );
  icons['ribbon-button-converttorange'] = (
    <>
      <rect
        x={3.5}
        y={6.5}
        width={15}
        height={19}
        fill={T69.white}
        stroke={GEARBLUE}
        strokeWidth={1.5}
      />
      <rect x={3.5} y={6.5} width={15} height={5} fill={GEARBLUE} />
      {l69('M3.5 16H18.5M11.5 11.5V25.5', '#c7d8f5', 1.1)}
      {arrow74('M20.5 16H28M24.5 12.5L28 16L24.5 19.5', T69.orange, 2.2)}
    </>
  );
  icons['ribbon-button-convert-to-data-table'] = (
    <>
      <rect
        x={3.5}
        y={6.5}
        width={17}
        height={19}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.5}
      />
      <rect x={3.5} y={6.5} width={17} height={5} fill={T69.soft} />
      {l69('M3.5 16H20.5M12 11.5V25.5', '#d5d5d5', 1.1)}
      {arrow74('M22 11L27 15.5M23.5 16L27 15.5L26.5 12', T69.orange, 1.8)}
      {cylinder74(19.5, 16)}
    </>
  );
  icons['ribbon-button-convert-from-data-table'] = (
    <>
      {cylinder74(4.5, 7)}
      {arrow74('M13 16L18.5 16M15.5 12.5L18.5 16L15.5 19.5', T69.orange, 1.9)}
      <rect
        x={19.5}
        y={7.5}
        width={9}
        height={17}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.4}
      />
      <rect x={19.5} y={7.5} width={9} height={4.5} fill={T69.soft} />
      {l69('M19.5 17H28.5M24 12V24.5', '#d5d5d5', 1)}
    </>
  );
}
