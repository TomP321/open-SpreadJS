import type React from 'react';
import {
  AX,
  C1,
  C1P,
  C2,
  C2P,
  WH,
  fill,
  strokePath,
  axes,
} from './chart-glyph-primitives.tsx';
import {
  lineBlue,
  lineGray,
  markersOn,
  areaUnder,
} from './chart-cartesian-glyphs.tsx';

export const lineAreaGlyphs: Record<string, React.ReactNode> = {
  // 2-D Line
  lineChart: (
    <>
      {axes}
      {strokePath(lineGray, C2, 1.4)}
      {strokePath(lineBlue, C1, 1.6)}
    </>
  ),
  lineStackedChart: (
    <>
      {axes}
      {areaUnder(lineGray, C2P, C2)}
      {strokePath('M8 12l4-3 4 4 4-6 4 3 4-4', C1, 1.6)}
    </>
  ),
  lineStacked100Chart: (
    <>
      {axes}
      {areaUnder('M8 25l4-3 4 2 4-4 4 1 4-3L28 24V27H7Z', C2P, C2)}
      {areaUnder('M8 14l4-4 4 5 4-7 4 4 4-5', WH, C1)}
    </>
  ),
  lineMarkersChart: (
    <>
      {axes}
      {strokePath(lineGray, C2, 1.3)}
      {markersOn(
        lineBlue,
        [
          [8, 21],
          [12, 15],
          [16, 18],
          [20, 10],
          [24, 15],
          [28, 9],
        ],
        C1,
      )}
    </>
  ),
  lineMarkersStackedChart: (
    <>
      {axes}
      {areaUnder(lineGray, C2P, C2)}
      {markersOn(
        lineGray,
        [
          [8, 24],
          [12, 22],
          [16, 16],
          [20, 21],
          [24, 19],
          [28, 20],
        ],
        C2,
      )}
      {strokePath('M8 12l4-3 4 4 4-6 4 3 4-4', C1, 1.5)}
    </>
  ),
  lineMarkersStacked100Chart: (
    <>
      {axes}
      {areaUnder('M8 25l4-3 4 2 4-4 4 1 4-3L28 24V27H7Z', C2P, C2)}
      {markersOn(
        'M8 14l4-4 4 5 4-7 4 4 4-5',
        [
          [8, 14],
          [12, 10],
          [16, 15],
          [20, 8],
          [24, 12],
          [28, 7],
        ],
        C1,
      )}
    </>
  ),

  // 2-D Area
  areaChart: (
    <>
      {axes}
      {areaUnder(lineGray, C2P, C2)}
      {areaUnder('M8 15l4-5 4 4 4-7 4 3 4-5', C1P, C1)}
    </>
  ),
  areaStackedChart: (
    <>
      {axes}
      {fill('M8 24l4-3 4 3 4-4 4 2 4-3V27H7V24Z', C2P)}
      {strokePath('M8 24l4-3 4 3 4-4 4 2 4-3', C2, 1.2)}
      {fill(
        'M8 16l4-4 4 4 4-6 4 3 4-5L28 21L24 18 20 21 16 18 12 21 8 16Z',
        C1P,
      )}
      {strokePath('M8 16l4-4 4 4 4-6 4 3 4-5', C1, 1.3)}
    </>
  ),
  areaStacked100Chart: (
    <>
      {axes}
      {fill('M7 27h21V22l-4-2-4 3-4-4-4 3-4-2V27Z', C2P)}
      {fill('M7 6h21v16l-4-2-4 3-4-4-4 3-4-2V6Z', C1P)}
      {strokePath('M28 22l-4-2-4 3-4-4-4 3-4-2H7', C2, 1.2)}
      {strokePath('M28 22l-4-2-4 3-4-4-4 3-4-2', AX, 0.8)}
    </>
  ),
};
