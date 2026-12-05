import React from 'react';
import {
  AX,
  C1,
  C1P,
  C2,
  fill,
  hair,
  strokePath,
  dot,
} from './chart-glyph-primitives.tsx';
import {
  stockMark,
  RADAR_POINTS,
  radarWeb,
  radarData,
  radarPoly,
} from './chart-special-glyphs.tsx';

export const stockRadarGlyphs: Record<string, React.ReactNode> = {
  // Stock
  stockHLCChart: (
    <>
      {hair('M7 5v22h18')}
      {stockMark(11, 8, 22, 14, null)}
      {stockMark(17, 6, 19, 10, null)}
      {stockMark(23, 10, 24, 20, null)}
    </>
  ),
  stockOHLCChart: (
    <>
      {hair('M7 5v22h18')}
      {stockMark(11, 8, 22, 14, 18)}
      {stockMark(17, 6, 19, 10, 13)}
      {stockMark(23, 10, 24, 20, 15)}
    </>
  ),
  stockVHLCChart: (
    <>
      {hair('M7 5v22h18')}
      {stockMark(11, 6, 17, 11, null, 6)}
      {stockMark(17, 5, 15, 9, null, 9)}
      {stockMark(23, 8, 18, 15, null, 4)}
    </>
  ),
  stockVOHLCChart: (
    <>
      {hair('M7 5v22h18')}
      {stockMark(11, 6, 17, 11, 14, 6)}
      {stockMark(17, 5, 15, 9, 12, 9)}
      {stockMark(23, 8, 18, 15, 11, 4)}
    </>
  ),

  // Radar
  radarChart: (
    <>
      {radarWeb}
      {strokePath(`M${radarPoly}`, C1, 1.6)}
      {strokePath(
        `M${RADAR_POINTS([5, 8.5, 6.5, 4, 8])
          .map(([x, y]) => `${x} ${y}`)
          .join('L')}`,
        C2,
        1.3,
      )}
    </>
  ),
  radarWithMarkersChart: (
    <>
      {radarWeb}
      {strokePath(`M${radarPoly}`, AX, 1.4)}
      {radarData.map(([x, y], i) => (
        <React.Fragment key={i}>{dot(x, y, 2, i % 2 ? C2 : C1)}</React.Fragment>
      ))}
    </>
  ),
  filledRadarChart: (
    <>
      {radarWeb}
      {fill(`M${radarPoly}Z`, C1P)}
      {strokePath(`M${radarPoly}`, C1, 1.4)}
    </>
  ),
};
