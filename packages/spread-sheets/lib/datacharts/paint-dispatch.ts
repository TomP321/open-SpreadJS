import type { DataChart } from './data-chart.ts';
import type { BoundPlot } from './binding.ts';
import type { Rect } from './paint-types.ts';
import type { IDataChartConfig } from './types.ts';
import { plotStyleOf } from './paint-style.ts';
import { paintTree } from './paint-treemap.ts';
import { paintPolar } from './polar-paint.ts';
import { paintPolarRadar } from './paint-radar.ts';
import { paintFunnelWaterfall } from './paint-funnel-waterfall.ts';
import { paintScatter } from './paint-scatter.ts';
import { paintCartesian } from './cartesian-paint.ts';

export function paintPlot(
  chart: DataChart,
  ctx: CanvasRenderingContext2D,
  bound: BoundPlot,
  area: Rect,
  palette: string[],
  config: IDataChartConfig,
) {
  const type = String(bound.plot.type ?? 'Column');
  const style = plotStyleOf(config);
  // Family dispatch.
  if (/^treemap$/i.test(type)) {
    paintTree(chart, ctx, bound, area, palette, style);
    return;
  }
  if (
    /^(pie|donut|rose|radialStackedBar|polarCoordinatesBar|polarCoordinatesStackedBar|sunburst)$/i.test(
      type,
    )
  ) {
    paintPolar(chart, ctx, bound, area, type, palette, style);
    return;
  }
  if (/radar/i.test(type)) {
    paintPolarRadar(ctx, bound, area, type, palette, style);
    return;
  }
  if (/^(funnel|waterfall)$/i.test(type)) {
    paintFunnelWaterfall(
      ctx,
      bound,
      area,
      type,
      palette,
      style,
      bound.plot.config,
    );
    return;
  }
  if (/^(scatter|bubble)$/i.test(type)) {
    paintScatter(chart, ctx, bound, area, type, palette, style, config);
    return;
  }
  paintCartesian(chart, ctx, bound, area, type, palette, style, config);
}
