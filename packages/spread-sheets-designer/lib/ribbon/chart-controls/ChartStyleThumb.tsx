import type { FC } from 'react';
import type { chartStylePresets } from '../../contextual-actions.ts';
import {
  BAR_HEIGHTS,
  BarCluster,
  LegendRow,
} from './chart-thumbnail-parts.tsx';

const INK = '#595959';
const RULE = '#d9d9d9';

/** Miniature chart applying one measured Chart Style preset. */
export interface ChartStyleThumbProps {
  preset: (typeof chartStylePresets)[number];
}

export const ChartStyleThumb: FC<ChartStyleThumbProps> = ({ preset }) => {
  const dark = preset.chartBack.includes('rgb');
  const back = dark ? '#5d5d5d' : '#ffffff';
  const ink = dark ? '#ffffff' : INK;
  const rule = dark ? '#7d7d7d' : RULE;
  const labelFill = dark ? '#e8e8e8' : '#f2f2f2';
  const plot = { x: 34, y: 96, w: 132, h: 64 };
  return (
    <svg
      style={{ maxWidth: '100%', flexShrink: 1 }}
      viewBox="0 0 200 124"
      width="200"
      height="124"
      aria-hidden="true"
      shapeRendering="geometricPrecision"
    >
      <rect
        x="0.5"
        y="0.5"
        width="199"
        height="123"
        rx="2"
        fill={back}
        stroke={RULE}
      />
      <rect x="62" y="8" width="76" height="9" rx="2" fill={ink} />
      {preset.pvMajor
        ? [22, 43, 64].map((offset) => (
            <rect
              key={offset}
              x={plot.x}
              y={plot.y - offset}
              width={plot.w}
              height="1"
              fill={rule}
            />
          ))
        : null}
      {preset.pcMajor
        ? [33, 66, 99].map((offset) => (
            <rect
              key={offset}
              x={plot.x + offset}
              y={plot.y - plot.h}
              width="1"
              height={plot.h}
              fill={rule}
            />
          ))
        : null}
      <rect
        x={plot.x - 2}
        y={plot.y - plot.h}
        width="2"
        height={plot.h}
        fill={ink}
      />
      <rect x={plot.x} y={plot.y} width={plot.w} height="2" fill={ink} />
      <BarCluster x={plot.x + 4} y={plot.y - 2} w={plot.w - 8} h={plot.h - 4} />
      {preset.labelsShow
        ? BAR_HEIGHTS.map((height, index) => (
            <rect
              key={index}
              x={plot.x + 4 + index * ((plot.w - 8) / 4) - 1}
              y={plot.y - 2 - (plot.h - 4) * height - 7}
              width={(plot.w - 8) / 4 + 2}
              height="4"
              rx="1"
              fill={labelFill}
              stroke={ink}
              strokeWidth="0.6"
            />
          ))
        : null}
      {preset.legendPosition === 1 ? (
        <LegendRow x={70} y={20} />
      ) : (
        <LegendRow x={70} y={112} />
      )}
    </svg>
  );
};
