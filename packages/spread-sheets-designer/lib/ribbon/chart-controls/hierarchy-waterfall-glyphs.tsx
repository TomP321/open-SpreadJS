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
import { ringArc } from './chart-special-glyphs.tsx';

export const hierarchyWaterfallGlyphs: Record<string, React.ReactNode> = {
  // Treemap / Sunburst
  treemapChart: (
    <>
      {box(7, 6, 12, 13, C1)}
      {box(7, 19, 6, 8, C1P, C1)}
      {box(13, 19, 6, 8, C2P, C2)}
      {box(19, 6, 9, 8, C2)}
      {box(19, 14, 9, 13, WH, C2)}
      {box(19, 21, 4.5, 6, C2P, C2)}
      {box(23.5, 21, 4.5, 6, C2P, C2)}
    </>
  ),
  sunburstChart: (
    <>
      {ringArc(11, -90, 90, C1, 4.5)}
      {ringArc(11, 90, 220, C2, 4.5)}
      {ringArc(11, 220, 270, C1P, 4.5)}
      {ringArc(6.5, -120, 40, C1P, 4)}
      {ringArc(6.5, 40, 160, C2P, 4)}
      {ringArc(6.5, 160, 240, C1, 4)}
      {dot(16.5, 17, 2.6, C1)}
    </>
  ),

  // Waterfall / Funnel
  waterfallChart: (
    <>
      {axes}
      {box(9, 11, 2.8, 16, C1)}
      {box(13.5, 12, 2.8, 5, WH, C2)}
      {box(18, 10, 2.8, 4, C2)}
      {box(22.5, 14, 2.8, 6, WH, C2)}
      {box(27 - 2.8, 8, 2.8, 19, C1)}
      {hair('M11.8 11h1.7M16.3 12h1.7M20.8 14h1.7M23.3 14h1.4', AX, 1)}
    </>
  ),
  funnelChart: (
    <>
      {fill('M6 7h21l-3 5.5H9z', C1P)}
      {fill('M9 14h15l-2.6 5.5h-9.8z', C1)}
      {fill('M11.6 21h9.8l-2 5.5h-5.8z', DK)}
      {strokePath('M6 7h21', WH, 1)}
      {strokePath('M9 14h15', WH, 1)}
      {strokePath('M11.6 21h9.8', WH, 1)}
    </>
  ),
};
