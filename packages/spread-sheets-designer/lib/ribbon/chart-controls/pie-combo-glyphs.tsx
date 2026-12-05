import type React from 'react';
import {
  AX,
  C1,
  C1P,
  C2,
  C2P,
  WH,
  DK,
  fill,
  box,
  hair,
  strokePath,
  dot,
  axes,
} from './chart-glyph-primitives.tsx';
import { areaUnder } from './chart-cartesian-glyphs.tsx';

export const pieComboGlyphs: Record<string, React.ReactNode> = {
  // Pie / Doughnut
  pieChart: (
    <>
      {fill('M16.5 17 L16.5 6 A11 11 0 1 1 6.8 20.9 Z', C1P)}
      {fill('M18.2 15.4 L18.2 5.6 A11 11 0 0 1 27.6 14.2 Z', C1)}
      {strokePath('M16.5 17 L16.5 6 A11 11 0 1 1 6.8 20.9 Z', AX, 1)}
      {strokePath('M18.2 15.4 L18.2 5.6 A11 11 0 0 1 27.6 14.2 Z', AX, 1)}
    </>
  ),
  doughnutChart: (
    <>
      {fill('M16.5 17 L16.5 6 A11 11 0 1 1 6.8 20.9 Z', C1P)}
      {fill('M18.2 15.4 L18.2 5.6 A11 11 0 0 1 27.6 14.2 Z', C1)}
      {dot(16.5, 17, 4.6, WH)}
      {strokePath('M16.5 17 L16.5 6 A11 11 0 1 1 6.8 20.9 Z', AX, 1)}
      {strokePath('M18.2 15.4 L18.2 5.6 A11 11 0 0 1 27.6 14.2 Z', AX, 1)}
      {strokePath('M16.5 12.4a4.6 4.6 0 1 0 .1 0Z', AX, 1)}
    </>
  ),

  // Combo
  comboChartColumnAndLine: (
    <>
      {axes}
      {box(9, 15, 2.4, 12, C1)}
      {box(11.6, 19, 2.4, 8, C2)}
      {box(16, 11, 2.4, 16, C1)}
      {box(18.6, 18, 2.4, 9, C2)}
      {box(23, 17, 2.4, 10, C1)}
      {box(25.6, 13, 2.4, 14, C2)}
      {strokePath('M9 11l5 6 7-9 7 4', DK, 1.6)}
    </>
  ),
  comboChartColumnAndArea: (
    <>
      {axes}
      {areaUnder('M8 14l4-4 4 5 4-7 4 4 4-5', C2P, C2)}
      {box(9, 17, 2.6, 10, WH, C2)}
      {box(12, 19, 2.6, 8, WH, C2)}
      {box(16, 15, 2.6, 12, C1)}
      {box(19, 18, 2.6, 9, WH, C2)}
      {box(23, 20, 2.6, 7, WH, C2)}
      {box(26, 16, 2.6, 11, WH, C2)}
    </>
  ),
  comboChartColumnAndLineAxis: (
    <>
      {axes}
      {hair('M28 6v21')}
      {box(9, 15, 2.6, 12, C1)}
      {box(12, 19, 2.6, 8, C2)}
      {box(16, 11, 2.6, 16, C1)}
      {box(19, 17, 2.6, 10, C2)}
      {box(23, 18, 2.6, 9, C1)}
      {box(26, 14, 2.6, 13, C2)}
      {strokePath('M9 10l5 7 6-9 7 5', DK, 1.6)}
    </>
  ),
};
