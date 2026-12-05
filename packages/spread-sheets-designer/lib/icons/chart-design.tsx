import React from 'react';
import { cluster74, plus74, arrow74, frame74 } from './contextual-pieces.tsx';
import { T69, l69, GEARBLUE, axis69, gear69 } from './tab-pieces.tsx';
import { circle } from './primitives.tsx';

export function registerChartDesign(
  icons: Record<string, React.ReactNode>,
): void {
  /* ---- Chart Design commands ------------------------------------------------------------ */
  icons['ribbon-button-add-chart-element'] = (
    <>
      {cluster74(6, 26, 1.05)}
      {plus74(26, 8, 5)}
    </>
  );
  icons['ribbon-button-quick-layout'] = (
    <>
      <rect
        x={4.5}
        y={4.5}
        width={23}
        height={23}
        fill={T69.white}
        stroke={T69.mid}
        strokeWidth={1.4}
      />
      <rect x={10.5} y={7} width={11} height={3} fill={T69.graphite} />
      {[12.5, 17, 21.5].map((x, index) => (
        <rect
          key={index}
          x={x}
          y={24 - [9, 5, 7][index]}
          width={3}
          height={[9, 5, 7][index]}
          fill={['#4472c4', '#ed7d31', '#a5a5a5'][index]}
        />
      ))}
      {l69('M8 24H27', T69.soft, 1.2)}
    </>
  );
  const colourPoints: [number, number, string][] = [
    [10, 8, '#4472c4'],
    [18, 7, '#ed7d31'],
    [23, 12, '#ffc000'],
    [8, 16, '#70ad47'],
    [16, 17, '#a5a5a5'],
    [23, 22, '#4472c4'],
    [11, 24, '#ed7d31'],
  ];
  icons['ribbon-button-change-colors'] = (
    <>
      {colourPoints.map(([cx, cy, colour], index) => (
        <circle key={index} cx={cx} cy={cy} r={4.4} fill={colour} />
      ))}
    </>
  );
  icons['ribbon-button-chart-styles'] = (
    <>
      <rect
        x={4.5}
        y={4.5}
        width={23}
        height={18}
        fill={T69.white}
        stroke={T69.mid}
        strokeWidth={1.4}
      />
      {[9.5, 14, 18.5].map((x, index) => (
        <rect
          key={index}
          x={x}
          y={19 - [9, 5, 7][index]}
          width={3.2}
          height={[9, 5, 7][index]}
          fill={['#4472c4', '#ed7d31', '#a5a5a5'][index]}
        />
      ))}
      {l69('M7 19H25', T69.soft, 1.2)}
      <path d="M4 24.5H28V28.5H4Z" fill={T69.blue} />
      <path d="M24 22.5l5 2 -5 2Z" fill={T69.deep} />
    </>
  );
  icons['ribbon-button-switch-row-column'] = (
    <>
      <rect
        x={7.5}
        y={7.5}
        width={17}
        height={17}
        fill={T69.white}
        stroke={T69.mid}
        strokeWidth={1.4}
      />
      {l69(
        'M7.5 13H24.5M7.5 18.5H24.5M13 7.5V24.5M18.5 7.5V24.5',
        '#e0e0e0',
        1,
      )}
      {arrow74('M4 11H21M17.5 7.5L21 11L17.5 14.5', GEARBLUE, 2)}
      {arrow74('M28 21H11M14.5 17.5L11 21L14.5 24.5', T69.yellow, 2.4)}
    </>
  );
  icons['ribbon-button-selectData'] = (
    <>
      <rect
        x={4.5}
        y={6.5}
        width={23}
        height={19}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.4}
      />
      <rect x={4.5} y={6.5} width={23} height={4.5} fill={T69.soft} />
      {l69(
        'M4.5 15H27.5M4.5 20.5H27.5M12.5 11V25.5M19.5 11V25.5',
        '#dcdcdc',
        1,
      )}
      <rect
        x={12.5}
        y={11}
        width={7}
        height={4}
        fill={T69.midBlue}
        stroke={GEARBLUE}
        strokeWidth={1.1}
      />
      {l69(
        'M6.5 23.5L10.5 20.5L14.5 22.5L18.5 18.5L22.5 21.5',
        T69.orange,
        1.6,
      )}
      {circle(18.5, 18.5, 1.5, T69.orange)}
    </>
  );
  icons['ribbon-button-change-chart-type'] = (
    <>
      {axis69()}
      {cluster74(11.5, 26, 0.95)}
      <path
        d="M7 4.5A11 11 0 0 1 25 8"
        fill="none"
        stroke={T69.orange}
        strokeWidth={2}
        strokeLinecap="butt"
      />
      <path d="M25 3L25.4 9 20 6.6Z" fill={T69.orange} />
    </>
  );
  icons['ribbon-button-move-chart'] = (
    <>
      {frame74(20, 16, 6, 6)}
      {[10, 14, 18].map((x, index) => (
        <rect
          key={index}
          x={x}
          y={18 - [6, 3.5, 5][index]}
          width={2.6}
          height={[6, 3.5, 5][index]}
          fill={['#4472c4', '#ed7d31', '#a5a5a5'][index]}
        />
      ))}
      {arrow74(
        'M16 22.5V29M13 26.5L16 29.5 19 26.5M8 24.5h-4.5M3.5 24.5l3-2.5M3.5 24.5l3 2.5M24 24.5h4.5M28.5 24.5l-3-2.5M28.5 24.5l-3 2.5',
        T69.mid,
        1.6,
      )}
    </>
  );
  icons['ribbon-button-chart-alt-text'] = (
    <>
      <rect
        x={4.5}
        y={6.5}
        width={23}
        height={19}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.4}
      />
      <path d="M6.5 22L11 15l3.5 4 3-6 8 9Z" fill={T69.midBlue} />
      <circle cx={9.5} cy={11} r={2.2} fill={T69.yellow} />
      <rect x={6.5} y={25.5} width={12} height={2.4} fill={T69.graphite} />
      <path
        d="M21.5 24.5l6 6M27.5 27.5l3-3"
        stroke={GEARBLUE}
        strokeWidth={2}
        fill="none"
        strokeLinecap="butt"
      />
    </>
  );
  icons['ribbon-button-formula-sparkline-settings'] = (
    <>
      {l69('M3 22l6-7 5 4 6-9 7 5', T69.blue, 2.2)}
      {gear69(24, 24, 6.5, GEARBLUE, undefined, 0, 8)}
    </>
  );
}
