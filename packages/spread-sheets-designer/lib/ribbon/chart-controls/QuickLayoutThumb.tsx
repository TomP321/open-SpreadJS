import type { FC } from 'react';
import type {
  ChartLayoutPatch,
  ChartLayoutPreset,
} from '../../contextual-actions.ts';
import {
  BAR_HEIGHTS,
  BarCluster,
  LegendRow,
  LegendColumn,
} from './chart-thumbnail-parts.tsx';

const INK = '#595959';
const RULE = '#d9d9d9';

/** Miniature column chart honoring one measured Quick Layout preset. */
export interface QuickLayoutThumbProps {
  preset: ChartLayoutPreset;
}

function renderLegend(preset: ChartLayoutPreset) {
  if (!preset.legendVisible) return null;
  switch (preset.legendPosition) {
    case 1:
      return <LegendRow x={14} y={preset.title ? 7 : 3.5} />;
    case 4:
      return <LegendRow x={14} y={43} />;
    default:
      return <LegendColumn x={46} y={16} />;
  }
}

export const QuickLayoutThumb: FC<QuickLayoutThumbProps> = ({ preset }) => {
  const plot = { x: 9, y: 37, w: 34, h: 22 };
  const valueAxis: ChartLayoutPatch | undefined = preset.axes.find(
    (axis) => axis.key === 'primaryValue',
  );
  const categoryAxis: ChartLayoutPatch | undefined = preset.axes.find(
    (axis) => axis.key === 'primaryCategory',
  );
  const major = valueAxis?.major === true;
  const minor = valueAxis?.minor === true;
  const valueVisible = valueAxis?.visible !== false;
  const categoryVisible = categoryAxis?.visible !== false;
  const grid = major || minor;
  const majorGridLines = major ? [11, 22] : [];
  const gridLines = major && minor ? [6, 12, 18] : majorGridLines;
  return (
    <svg
      style={{ maxWidth: '100%', flexShrink: 1 }}
      viewBox="0 0 55 48"
      width="55"
      height="48"
      aria-hidden="true"
      shapeRendering="geometricPrecision"
    >
      <rect
        x="0.5"
        y="0.5"
        width="54"
        height="47"
        rx="2"
        fill="#ffffff"
        stroke={RULE}
      />
      {preset.title ? (
        <rect x="16" y="3.5" width="23" height="4" rx="1" fill={INK} />
      ) : null}
      {preset.title &&
      preset.axes.some((axis) => axis.titleText === 'Axis Titles') ? (
        <rect x="19" y="8.5" width="17" height="2.5" rx="1" fill="#8c8c8c" />
      ) : null}
      {grid
        ? gridLines.map((offset) => (
            <rect
              key={offset}
              x={plot.x}
              y={plot.y - offset}
              width={plot.w}
              height="0.8"
              fill={RULE}
            />
          ))
        : null}
      {valueVisible !== false ? (
        <rect
          x={plot.x - 1.2}
          y={plot.y - plot.h}
          width="1.2"
          height={plot.h}
          fill="#8c8c8c"
        />
      ) : null}
      {categoryVisible !== false ? (
        <rect
          x={plot.x}
          y={plot.y}
          width={plot.w}
          height="1.2"
          fill="#8c8c8c"
        />
      ) : null}
      <BarCluster
        x={plot.x + 1}
        y={plot.y - 1.2}
        w={plot.w - 2}
        h={plot.h - 2}
      />
      {preset.labelsShow
        ? BAR_HEIGHTS.map((height, index) => (
            <rect
              key={index}
              x={plot.x + 1 + index * ((plot.w - 2) / 4) - 0.5}
              y={plot.y - 1.2 - (plot.h - 2) * height - 3}
              width={(plot.w - 2) / 4 + 1}
              height="2"
              rx="0.5"
              fill="#f2f2f2"
              stroke="#9e9e9e"
              strokeWidth="0.4"
            />
          ))
        : null}
      {preset.axes.some((axis) => axis.titleText === 'Axis Titles') &&
      categoryVisible !== false ? (
        <rect
          x={plot.x}
          y={plot.y + 2.5}
          width={plot.w}
          height="2.5"
          rx="1"
          fill="#8c8c8c"
        />
      ) : null}
      {preset.axes.some((axis) => axis.titleText === 'Axis Titles') &&
      valueVisible !== false ? (
        <rect
          x={plot.x - 5.5}
          y={plot.y - plot.h}
          width="2.5"
          height={plot.h}
          rx="1"
          fill="#8c8c8c"
        />
      ) : null}
      {renderLegend(preset)}
    </svg>
  );
};
