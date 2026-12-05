import React from 'react';
import { l69, T69, GEARBLUE } from './tab-pieces.tsx';
import { cluster74 } from './contextual-pieces.tsx';
import { circle } from './primitives.tsx';

export function registerSparklineDesign(
  icons: Record<string, React.ReactNode>,
): void {
  /* ---- Sparkline commands --------------------------------------------------------------- */
  icons['ribbon-button-sparkline-line-type'] = (
    <>
      {l69('M4 22l6-8 5 5 6-11 7 6', T69.blue, 2.4)}
      {[
        [4, 22],
        [10, 14],
        [15, 19],
        [21, 8],
        [28, 14],
      ].map(([cx, cy], index) => (
        <circle
          key={index}
          cx={cx}
          cy={cy}
          r={1.6}
          fill={T69.midBlue}
          stroke={T69.blue}
          strokeWidth={1}
        />
      ))}
    </>
  );
  icons['ribbon-button-sparkline-column-type'] = (
    <>
      {cluster74(6.5, 25.5, 1.05)}
      {l69('M4 25.5H28', T69.mid, 1.4)}
    </>
  );
  icons['ribbon-button-sparkline-winloss-type'] = (
    <>
      {l69('M4 16H28', T69.mid, 1.6)}
      {[
        [6, 6],
        [13, 3.5],
        [20, 4.5],
      ].map(([x, h], index) => (
        <rect
          key={`u${index}`}
          x={x}
          y={15 - h}
          width={4.5}
          height={h}
          fill={T69.green}
        />
      ))}
      {[
        [9.5, 5],
        [16.5, 7],
        [23.5, 3.5],
      ].map(([x, h], index) => (
        <rect
          key={`d${index}`}
          x={x}
          y={17}
          width={4.5}
          height={h}
          fill={T69.redSoft}
        />
      ))}
    </>
  );
  icons['sparkline-color-icon'] = (
    <>
      {l69('M4 24l7-9 5 4 6-9 6 5', T69.blue, 2.4)}
      <rect
        x={3.5}
        y={3.5}
        width={9}
        height={7}
        fill={T69.blue}
        stroke={T69.deep}
        strokeWidth={1.2}
      />
    </>
  );
  icons['ribbon-button-sparkline-marker-color'] = (
    <>
      {[6, 12, 18].flatMap((x, row) =>
        [6, 12, 18].map((y, col) => {
          const colors = [
            ['#4472c4', '#ed7d31', '#a5a5a5'],
            ['#ffc000', '#70ad47', '#4472c4'],
            ['#ed7d31', '#a5a5a5', '#70ad47'],
          ];
          return (
            <circle
              key={`${row}-${col}`}
              cx={x + 2}
              cy={y + 2}
              r={3.4}
              fill={colors[row][col]}
            />
          );
        }),
      )}
    </>
  );
  icons['ribbon-button-sparkline-group'] = (
    <>
      <rect
        x={4.5}
        y={8.5}
        width={10}
        height={15}
        fill={T69.faintBlue}
        stroke={GEARBLUE}
        strokeWidth={1.3}
      />
      <rect
        x={17.5}
        y={8.5}
        width={10}
        height={15}
        fill={T69.faintBlue}
        stroke={GEARBLUE}
        strokeWidth={1.3}
      />
      {l69('M6 20l3.5-5 3 3 2.5-4M19 20l3.5-5 3 3 2.5-4', T69.blue, 1.6)}
      {l69('M14 6H25M14 6V11M25 26H14M25 26V21', T69.green, 1.8)}
    </>
  );
  icons['ribbon-button-sparkline-ungroup'] = (
    <>
      <rect
        x={4.5}
        y={8.5}
        width={10}
        height={15}
        fill={T69.faintBlue}
        stroke={GEARBLUE}
        strokeWidth={1.3}
      />
      <rect
        x={17.5}
        y={8.5}
        width={10}
        height={15}
        fill={T69.faintBlue}
        stroke={GEARBLUE}
        strokeWidth={1.3}
      />
      {l69('M6 20l3.5-5 3 3 2.5-4M19 20l3.5-5 3 3 2.5-4', T69.blue, 1.6)}
      {l69('M15.5 4L22 11M22 4L15.5 11', T69.red, 2.2)}
    </>
  );
  icons['ribbon-button-clearall'] = (
    <>
      <path
        d="M8 27.5L20 14l6.5 6.5L14 31H8Z"
        fill="#f8cbad"
        stroke={T69.orange}
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
      {l69('M8 27.5L14 31M20 14L26.5 20.5', '#c66', 1.2)}
      {l69('M6 12l6-7 5 4 6-9 6 5', '#c9c9c9', 2.2)}
      {circle(23, 10, 1.5, T69.midBlue)}
    </>
  );
}
