import type React from 'react';
import {
  C1,
  C1P,
  C2,
  C2P,
  strokePath,
  dot,
  axes,
} from './chart-glyph-primitives.tsx';

export const scatterBubbleGlyphs: Record<string, React.ReactNode> = {
  // Scatter / Bubble
  scatterChart: (
    <>
      {axes}
      {dot(10, 20, 1.9, C1)}
      {dot(12.5, 13, 1.9, C1)}
      {dot(17, 22, 1.9, C1)}
      {dot(20.5, 10, 1.9, C1)}
      {dot(23, 17, 1.9, C1)}
      {dot(14.5, 24, 1.9, C2)}
      {dot(21, 23, 1.9, C2)}
      {dot(26, 8, 1.9, C2)}
    </>
  ),
  scatterSmoothMarkersChart: (
    <>
      {axes}
      {strokePath('M9 22C13 14 17 24 21 13S26 9 27 10', C1, 1.4)}
      {dot(9, 22, 1.8, C1)}
      {dot(14.5, 18, 1.8, C1)}
      {dot(21, 13, 1.8, C1)}
      {dot(27, 10, 1.8, C1)}
      {strokePath('M9 25C14 22 18 26 22 20S26 19 27 18', C2, 1.3)}
      {dot(9, 25, 1.6, C2)}
      {dot(18, 25, 1.6, C2)}
      {dot(27, 18, 1.6, C2)}
    </>
  ),
  scatterSmoothChart: (
    <>
      {axes}
      {strokePath('M9 22C13 14 17 24 21 13S26 9 27 10', C1, 1.6)}
      {strokePath('M9 25C14 22 18 26 22 20S26 19 27 18', C2, 1.4)}
    </>
  ),
  scatterStraightMarkersChart: (
    <>
      {axes}
      {strokePath('M9 22l5-6 6 6 7-10', C1, 1.3)}
      {dot(9, 22, 1.8, C1)}
      {dot(14, 16, 1.8, C1)}
      {dot(20, 22, 1.8, C1)}
      {dot(27, 12, 1.8, C1)}
      {strokePath('M9 25l6-2 6 4 6-7', C2, 1.2)}
      {dot(9, 25, 1.6, C2)}
      {dot(15, 23, 1.6, C2)}
      {dot(21, 27, 1.6, C2)}
      {dot(27, 20, 1.6, C2)}
    </>
  ),
  scatterStraightChart: (
    <>
      {axes}
      {strokePath('M9 22l5-6 6 6 7-10', C1, 1.6)}
      {strokePath('M9 25l6-2 6 4 6-7', C2, 1.4)}
    </>
  ),
  bubbleChart: (
    <>
      {axes}
      {dot(12, 13, 4.4, C2)}
      {dot(19, 9.5, 2.4, C2P, C2)}
      {dot(15.5, 21, 4, C1P, C1)}
      {dot(23, 19, 2.8, C1)}
    </>
  ),
};
