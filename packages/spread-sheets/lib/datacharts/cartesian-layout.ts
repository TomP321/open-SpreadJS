import type { PlotStyle, Rect, CartesianFrame } from './paint-types.ts';
import type { BoundPlot } from './binding.ts';
import {
  isHorizontal,
  isPercentStack,
  cartesianValueExtent,
} from './cartesian-extent.ts';
import { niceScale } from './paint-scale.ts';
import { formatTick, inkWidth } from './paint-text.ts';

export const AXIS_LABEL_FONT = (style: PlotStyle) => style.labelFont;

export function layoutCartesian(
  ctx: CanvasRenderingContext2D,
  bound: BoundPlot,
  area: Rect,
  type: string,
  style: PlotStyle,
  legendSide: 'left' | 'right' | 'none',
  legendWidth: number,
  axisFormat?: string,
): CartesianFrame {
  const horizontal = isHorizontal(type);
  let scale: { min: number; max: number; ticks: number[] };
  if (isPercentStack(type)) {
    const ticks: number[] = [];
    for (let i = 0; i <= 10; i++) ticks.push(i / 10);
    scale = { min: 0, max: 1, ticks };
  } else {
    const { min, max } = cartesianValueExtent(bound, type);
    // Stock axes (candlestick/ohlc) split the range into eight intervals.
    scale = bound.stock
      ? niceScale(min, max, 8, [1, 2, 2.5, 5, 10])
      : niceScale(min, max);
  }
  const labels = scale.ticks.map((t) => formatTick(t, type, axisFormat));
  const valueLabelWidth = Math.max(
    ...labels.map((t) => inkWidth(ctx, t, AXIS_LABEL_FONT(style))),
  );
  const categoryWidth = bound.categories.length
    ? Math.max(
        ...bound.categories.map((t) =>
          inkWidth(ctx, String(t), AXIS_LABEL_FONT(style)),
        ),
      )
    : 0;
  // Trial gutters (measured in chart-BOX coordinates; our canvas sits 4 px
  // inside the box, so all absolutes are shifted -4): vertical charts
  // left = 14 + maxValueLabel + 4, right = W - 3, top = 8, bottom = H - 38
  // (box plot [49,461]x[12,266] in a 468x308 crop).
  // Horizontal charts: left = 14 + maxCategoryLabel + 11, right = W - 17,
  // top = 0, bottom = H - 34 (box plot [57,447]x[4,270]).
  const pad = 3;
  let left = horizontal
    ? area.x + 14 + categoryWidth + 11
    : area.x + 14 + valueLabelWidth + 4;
  let right =
    area.x + area.width - pad - (legendSide === 'right' ? legendWidth : 0);
  if (horizontal) right = area.x + area.width - 17;
  const top = area.y + (horizontal ? 0 : 8);
  const bottom = area.y + area.height - (horizontal ? 34 : 38);
  if (legendSide === 'left') left += legendWidth;
  return {
    plot: {
      x: left,
      y: top,
      width: Math.max(10, right - left),
      height: Math.max(10, bottom - top),
    },
    scale,
    style,
  };
}
