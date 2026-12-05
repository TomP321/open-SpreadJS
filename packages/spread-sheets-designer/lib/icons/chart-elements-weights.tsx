import React from 'react';
import { l69, T69, GEARBLUE } from './tab-pieces.tsx';
import { arrow74, frame74, cluster74 } from './contextual-pieces.tsx';

export function registerChartElementsWeights(
  icons: Record<string, React.ReactNode>,
): void {
  /* ---- Add Chart Element flyout glyphs -------------------------------------------------- */
  icons['ribbon-control-dropdown-axes'] = (
    <>
      {l69('M8 4V28H28', T69.ink, 1.8)}
      {arrow74(
        'M13 12H23M17 8.5L13 12 17 15.5M19 21H9M12 17.5L9 21 12 24.5',
        GEARBLUE,
        1.8,
      )}
    </>
  );
  icons['ribbon-control-dropdown-axistitles'] = (
    <>
      {l69('M12 4V24H30', T69.ink, 1.8)}
      <rect x={4.5} y={10} width={3.4} height={14} fill={T69.graphite} />
      <rect x={13} y={26} width={15} height={3.4} fill={T69.graphite} />
    </>
  );
  icons['ribbon-control-dropdown-charttitle'] = (
    <>
      {frame74(23, 19, 4.5, 7)}
      <rect x={11} y={10} width={10} height={3} fill={T69.graphite} />
    </>
  );
  icons['ribbon-control-dropdown-errorbar'] = (
    <>
      {cluster74(8, 26, 1)}
      {l69('M10.5 6.5V12M8 6.5H13M21 12.5V17M18.5 12.5H23.5', T69.ink, 1.6)}
    </>
  );
  icons['ribbon-control-dropdown-gridlines'] = (
    <>
      {l69('M5 11H27M5 17H27M5 23H27M11 5V27M17 5V27M23 5V27', '#c9c9c9', 1.3)}
      {l69('M5 5V27H27', T69.ink, 1.8)}
    </>
  );
  icons['ribbon-control-dropdown-datalabels'] = (
    <>
      {cluster74(7, 27, 1)}
      <rect
        x={10.5}
        y={7.5}
        width={6}
        height={4.5}
        fill={T69.white}
        stroke={T69.mid}
        strokeWidth={1.1}
      />
      <rect
        x={17}
        y={3.5}
        width={6}
        height={4.5}
        fill={T69.white}
        stroke={T69.mid}
        strokeWidth={1.1}
      />
      {l69('M12 10H14.5M18.5 6H21', T69.mid, 1.2)}
    </>
  );
  icons['ribbon-control-dropdown-legend'] = (
    <>
      {frame74(22, 14, 5, 6)}
      {[9, 13.5, 18].map((x, index) => (
        <rect
          key={index}
          x={x}
          y={16 - [6, 3.5, 5][index]}
          width={2.5}
          height={[6, 3.5, 5][index]}
          fill={['#4472c4', '#ed7d31', '#a5a5a5'][index]}
        />
      ))}
      {l69('M7 16H25', T69.soft, 1.2)}
      {['#4472c4', '#ed7d31', '#a5a5a5'].map((c, index) => (
        <g key={c}>
          <rect x={5.5 + index * 8.5} y={23} width={3} height={3} fill={c} />
          <rect
            x={9.5 + index * 8.5}
            y={23.8}
            width={4}
            height={1.5}
            fill={T69.soft}
          />
        </g>
      ))}
    </>
  );
  icons['ribbon-control-dropdown-trendline'] = (
    <>
      {l69('M4 25l6-7 5 3 6-9 7 5', T69.mid, 2)}
      {l69('M4 24L28 7', T69.red, 2)}
      {l69('M4 24l4-1.7M10.5 20.6l3.5-1.5', T69.white, 1.4)}
    </>
  );

  /* ---- Weight combo line glyphs (thickness = the value it writes) ------------------------ */
  const weightLine74 = (w: number): React.ReactElement => (
    <rect
      x={4}
      y={16 - w / 2}
      width={24}
      height={w}
      rx={w / 2}
      fill={T69.graphite}
    />
  );
  icons['ribbon-control-dropdown-sparkline-dot25'] = weightLine74(1.2);
  icons['ribbon-control-dropdown-sparkline-dot1'] = weightLine74(2.4);
  icons['ribbon-control-dropdown-sparkline-dot225'] = weightLine74(4);
  icons['ribbon-control-dropdown-sparkline-dot3'] = weightLine74(5.4);
  icons['ribbon-control-dropdown-sparkline-dot45'] = weightLine74(7);
  icons['ribbon-control-dropdown-sparkline-dot6'] = weightLine74(9);
  icons['ribbon-control-dropdown-sparkline-weight-custom'] = (
    <>
      {l69('M4 20H28', T69.graphite, 3)}
      {[6, 12, 18].map((x) => (
        <rect key={x} x={x} y={4} width={3} height={3} fill={T69.soft} />
      ))}
      {l69('M7.5 5.5L22 17.5', GEARBLUE, 1.4)}
      <path
        d="M22 17.5l4 3 -2 3 -4 -3Z"
        fill={T69.midBlue}
        stroke={GEARBLUE}
        strokeWidth={1}
      />
    </>
  );
}
