import type { DataChart } from './data-chart.ts';
import type { BoundPlot } from './binding.ts';
import type { Rect, PlotStyle, HitRegion } from './paint-types.ts';
import type { IDataChartConfig } from './types.ts';
import { isHorizontal, isStack } from './cartesian-extent.ts';
import { legendItems } from './paint-style.ts';
import { legendReserve, paintLegend } from './paint-legend.ts';
import { layoutCartesian } from './cartesian-layout.ts';
import { paintGrid, paintTickLabels } from './cartesian-grid.ts';
import { paintLineArea } from './cartesian-line-area.ts';
import { paintStockMarks } from './cartesian-stock.ts';
import { paintStackedBars, paintGroupedBars } from './cartesian-bars.ts';
import { paintDataLabels } from './paint-data-labels.ts';

export function paintCartesian(
  chart: DataChart,
  ctx: CanvasRenderingContext2D,
  bound: BoundPlot,
  area: Rect,
  type: string,
  palette: string[],
  style: PlotStyle,
  config: IDataChartConfig,
) {
  const horizontal = isHorizontal(type);
  const legend = legendItems(bound);
  const legendSide: 'right' | 'none' = legend.length ? 'right' : 'none';
  const legendWidth = legend.length ? legendReserve(ctx, legend, style) : 0;
  // Trial-measured (axis-format crop): the value-axis labels go through the
  // axis `format` custom-format string and the gutter is sized on the
  // FORMATTED labels (",.0f" widens the plot left edge 49 -> 65 px).
  const axes = config.config?.plotAreas?.[0]?.axes ?? [];
  const wantY = !isHorizontal(type);
  const fmtAxis =
    axes.find((a: { type?: number }) => Number(a?.type) === (wantY ? 1 : 0)) ??
    axes.find((a: { format?: unknown }) => a?.format);
  const rawFormat = fmtAxis?.format;
  const fmtValue = Array.isArray(rawFormat)
    ? String(rawFormat[0]?.value ?? '')
    : String(rawFormat?.value ?? '');
  const frame = layoutCartesian(
    ctx,
    bound,
    area,
    type,
    style,
    legendSide,
    legendWidth,
    fmtValue || undefined,
  );
  paintGrid(ctx, frame, type, bound.categories);
  paintTickLabels(ctx, frame, type, bound.categories);
  const { plot, scale } = frame;
  const span = scale.max - scale.min || 1;
  const toValue = (v: number): number => (v - scale.min) / span;
  // Trial: bars stand on the zero baseline, but when zero is outside the axis
  // range they start at the axis edge (measured: 262.5 avg bar ends at the
  // 160 minimum, not below the plot).
  const baseValue = Math.max(scale.min, Math.min(scale.max, 0));
  const sink: {
    hits: HitRegion[];
    title: string;
    line: string;
    color: string;
  } = { hits: [], title: '', line: '', color: '' };
  chart._hits = sink.hits;

  switch (true) {
    case /^(line|area|stackedArea|percentStackedArea|rangeArea)$/i.test(type):
      paintLineArea(ctx, bound, frame, type, palette, sink);
      break;
    case /candlestick|ohlc/i.test(type):
      paintStockMarks(ctx, bound, frame, type, palette);
      break;
    case isStack(type):
      paintStackedBars(
        ctx,
        bound,
        plot,
        horizontal,
        palette,
        toValue,
        sink,
        type,
      );
      break;
    default:
      paintGroupedBars(
        ctx,
        bound,
        plot,
        horizontal,
        palette,
        toValue,
        sink,
        baseValue,
      );
  }
  paintDataLabels(ctx, bound, frame, type, palette);
  // Axis lines: the value-axis line (left/bottom) and the zero baseline.
  ctx.strokeStyle = '#a6a6a6';
  ctx.lineWidth = 1;
  ctx.beginPath();
  if (horizontal) {
    ctx.moveTo(Math.round(plot.x) + 0.5, plot.y);
    ctx.lineTo(Math.round(plot.x) + 0.5, plot.y + plot.height);
  } else {
    ctx.moveTo(plot.x, Math.round(plot.y + plot.height) + 0.5);
    ctx.lineTo(plot.x + plot.width, Math.round(plot.y + plot.height) + 0.5);
    ctx.moveTo(Math.round(plot.x) + 0.5, plot.y);
    ctx.lineTo(Math.round(plot.x) + 0.5, plot.y + plot.height);
  }
  ctx.stroke();
  if (legendSide === 'right')
    paintLegend(
      ctx,
      legend,
      {
        x: plot.x + plot.width,
        y: plot.y,
        width: legendWidth,
        height: plot.height,
      },
      palette,
      style,
      bound,
    );
  void chart;
}
