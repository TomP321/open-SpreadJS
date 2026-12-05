import type React from 'react';
import { axes } from './chart-glyph-primitives.tsx';
import {
  columnSet,
  barSet,
  stackedColumns,
  stackedBars,
} from './chart-cartesian-glyphs.tsx';

export const columnBarGlyphs: Record<string, React.ReactNode> = {
  // 2-D Column / 2-D Bar
  clusteredColumnChart: (
    <>
      {axes}
      {columnSet([
        { x: 9, h1: 15, h2: 11, h3: 8 },
        { x: 16, h1: 17, h2: 9, h3: 12 },
        { x: 23, h1: 12, h2: 14, h3: 6 },
      ])}
    </>
  ),
  stackedColumnChart: (
    <>
      {axes}
      {stackedColumns([
        { x: 9, h1: 10, h2: 7 },
        { x: 16, h1: 13, h2: 4 },
        { x: 23, h1: 8, h2: 9 },
      ])}
    </>
  ),
  stackedColumn100Chart: (
    <>
      {axes}
      {stackedColumns(
        [
          { x: 9, h1: 12, h2: 9 },
          { x: 16, h1: 8, h2: 13 },
          { x: 23, h1: 15, h2: 6 },
        ],
        true,
      )}
    </>
  ),
  clusteredBarChart: (
    <>
      {axes}
      {barSet([
        { y: 8, l1: 16, l2: 12, l3: 8 },
        { y: 15.5, l1: 12, l2: 17, l3: 6 },
        { y: 23, l1: 8, l2: 14, l3: 11 },
      ])}
    </>
  ),
  stackedBarChart: (
    <>
      {axes}
      {stackedBars([
        { y: 8.5, l1: 10, l2: 8 },
        { y: 16, l1: 13, l2: 4 },
        { y: 23.5, l1: 7, l2: 11 },
      ])}
    </>
  ),
  stackedBar100Chart: (
    <>
      {axes}
      {stackedBars(
        [
          { y: 8.5, l1: 12, l2: 9 },
          { y: 16, l1: 8, l2: 13 },
          { y: 23.5, l1: 14, l2: 7 },
        ],
        true,
      )}
    </>
  ),
};
