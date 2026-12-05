import React from 'react';
import { cluster74, plus74 } from './contextual-pieces.tsx';
import { T69, l69 } from './tab-pieces.tsx';

export function registerChartRefinements(
  icons: Record<string, React.ReactNode>,
): void {
  /* Chart Design 24px glyphs — official inks 21x22 / 24x24 / 21x20 / 22x22; ours measured
     19x17.5 / 19x19 / 18x19.5 / 19x19: enlarge the art to the same glyph box. */
  icons['ribbon-button-add-chart-element'] = (
    <>
      {cluster74(4.5, 29, 1.2)}
      {plus74(26.5, 7.5, 5.6)}
    </>
  );
  icons['ribbon-button-quick-layout'] = (
    <>
      <rect
        x={2.5}
        y={2.5}
        width={27}
        height={27}
        fill={T69.white}
        stroke={T69.ink}
        strokeWidth={1.6}
      />
      <rect x={9.5} y={5} width={13} height={3.4} fill={T69.graphite} />
      {[11, 16, 21].map((x, index) => (
        <rect
          key={index}
          x={x}
          y={26 - [12, 7, 9.5][index]}
          width={3.4}
          height={[12, 7, 9.5][index]}
          fill={['#4472c4', '#ed7d31', '#a5a5a5'][index]}
        />
      ))}
      {l69('M5.5 26H26.5', T69.mid, 1.4)}
    </>
  );
  const colourPoints: [number, number, string][] = [
    [9.5, 7.5, '#4472c4'],
    [19, 6, '#ed7d31'],
    [25, 12.5, '#ffc000'],
    [7, 17, '#70ad47'],
    [15.5, 16, '#a5a5a5'],
    [24.5, 23.5, '#4472c4'],
    [11.5, 25.5, '#ed7d31'],
  ];
  icons['ribbon-button-change-colors'] = (
    <>
      {colourPoints.map(([cx, cy, colour], index) => (
        <circle key={index} cx={cx} cy={cy} r={5} fill={colour} />
      ))}
    </>
  );
  icons['ribbon-button-chart-styles'] = (
    <>
      <rect
        x={3}
        y={3}
        width={24}
        height={20}
        fill={T69.white}
        stroke={T69.mid}
        strokeWidth={1.5}
      />
      {[8.5, 13.5, 18.5].map((x, index) => (
        <rect
          key={index}
          x={x}
          y={20 - [11, 6, 8.5][index]}
          width={3.4}
          height={[11, 6, 8.5][index]}
          fill={['#4472c4', '#ed7d31', '#a5a5a5'][index]}
        />
      ))}
      {l69('M5.5 20H25', T69.soft, 1.3)}
      <path d="M5 24.5L28 20l2.5 2.5-2.5 2.5-2.5-2.5z" fill={T69.blue} />
      {l69('M6 27.5L16 25.6', T69.deep, 1.6)}
    </>
  );
}
