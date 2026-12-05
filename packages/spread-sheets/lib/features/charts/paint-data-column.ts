import type { Chart } from './chart.ts';
import { readSeriesData } from './data.ts';
import type { JsonRecord } from './types.ts';
import { computeScale } from './scale.ts';
import { AXIS_FONT, LABEL } from './paint-data-style.ts';
import type { Rect } from './paint-data-style.ts';
import { drawValueAxis } from './paint-data-axis.ts';
import { resolveChartColor } from './colors-resolve.ts';
import { drawLegend, legendEntriesFor } from './paint-data-legend.ts';

/** boxWhisker / paretoLine / regionMap: clustered columns (first row / all rows). */
export function paintColumnFallback(
  chart: Chart,
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  data: ReturnType<typeof readSeriesData>,
  publicType: number,
  legend: JsonRecord,
): void {
  const sheet = chart._sheet;
  const single = publicType === 53;
  const series = single ? data.series.slice(0, 1) : data.series;
  const all = series
    .flatMap((s) => s.values)
    .filter((v): v is number => v !== null);
  const max = all.length ? Math.max(...all) : 1;
  const scale = computeScale(Math.min(0, ...all), max, { exactMax: true });
  const plot: Rect = {
    x: 16,
    y: 38,
    width: Math.max(10, width - 16 - 11),
    height: Math.max(10, height - 38 - 78),
  };
  drawValueAxis(ctx, plot, scale, legend.visible !== false);
  const count = Math.max(1, data.categories.length);
  const band = plot.width * 0.752;
  const bandX = plot.x + (plot.width - band) / 2;
  const slot = band / count;
  series.forEach((ser, s) => {
    const cluster = single ? slot / 1.06 : slot * 0.7;
    const barW = single
      ? cluster
      : (cluster - (series.length - 1)) / series.length;
    data.categories.forEach((_, i) => {
      const v = ser.values[i];
      if (v === null || v === undefined) return;
      const y =
        plot.y + plot.height * (1 - (v - scale.min) / (scale.max - scale.min));
      const bx = single
        ? bandX + slot * i
        : bandX + slot * i + (slot - cluster) / 2 + s * (barW + 1);
      ctx.fillStyle =
        resolveChartColor(
          single ? 'accent 1 0' : `accent ${s + 1} 0`,
          sheet,
          '#4472c4',
        ) ?? '#4472c4';
      ctx.fillRect(
        Math.round(bx),
        Math.round(y),
        Math.round(barW),
        Math.round(plot.y + plot.height - y),
      );
    });
  });
  // categories
  ctx.font = AXIS_FONT;
  ctx.fillStyle = LABEL;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';
  data.categories.forEach((label, i) => {
    ctx.fillText(
      String(label),
      bandX + slot * i + slot / 2,
      plot.y + plot.height + 8,
    );
  });
  if (legend.visible !== false)
    drawLegend(
      ctx,
      width,
      height,
      legendEntriesFor(chart, data, publicType),
      Number(legend.position ?? 4),
    );
}
