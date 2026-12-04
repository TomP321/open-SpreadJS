import React from 'react';
import { tabThemeDefaults } from '../colors.ts';

/** Series colors of the default workbook theme (accent 1..6). */
const SERIES = [tabThemeDefaults[4], tabThemeDefaults[5], tabThemeDefaults[6], tabThemeDefaults[7]];
/** Bar cluster used by every preview: heights (of 100) and x positions. */
export const BAR_HEIGHTS = [0.85, 0.5, 0.62, 0.42];

export function BarCluster({ x, y, w, h, scale = 1 }: { x: number; y: number; w: number; h: number; scale?: number }): React.ReactElement {
  const bars = BAR_HEIGHTS.map((height, index) => (
    <rect key={index} x={x + index * (w / 4)} y={y - h * height * scale} width={w / 5} height={h * height * scale} fill={SERIES[index]} />
  ));
  return <g>{bars}</g>;
}

/** Three series chips in one row (bottom/top legend). */
export function LegendRow({ x, y }: { x: number; y: number }): React.ReactElement {
  return (
    <g>
      {SERIES.slice(0, 3).map((color, index) => (
        <g key={color}>
          <rect x={x + index * 10} y={y} width="3.5" height="3.5" fill={color} />
          <rect x={x + index * 10 + 4.5} y={y + 1.2} width="4.5" height="1.4" fill="#c8c8c8" />
        </g>
      ))}
    </g>
  );
}

/** Vertical legend chips at the right edge. */
export function LegendColumn({ x, y }: { x: number; y: number }): React.ReactElement {
  return (
    <g>
      {SERIES.slice(0, 3).map((color, index) => (
        <g key={color}>
          <rect x={x} y={y + index * 7} width="3" height="3" fill={color} />
          <rect x={x + 4} y={y + index * 7 + 1} width="4" height="1.2" fill="#c8c8c8" />
        </g>
      ))}
    </g>
  );
}
