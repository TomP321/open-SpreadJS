/**
 * Painting for the DataCharts types (boxWhisker, funnel, paretoLine,
 * regionMap, sunburst, treemap, waterfall). The trial renders these offline
 * with simplified fallback glyphs; every rectangle radius, band and colour
 * here was measured black-box from the official trial screenshots on the
 * 420x280 comparison chart (see docs/STATUS.md TASK 39 family 4 notes).
 */

import type { Chart } from './chart.ts';
import type { JsonRecord } from './types.ts';
import { resolveChartColor } from './colors-resolve.ts';
import { getLegend, getTitle } from './accessors.ts';
import { readSeriesData, resolveRefText } from './data.ts';
import { dataSeriesRefs, LAYOUT_PUBLIC_TYPE } from './data-charts.ts';
import { paintColumnFallback } from './paint-data-column.ts';
import { paintFunnel } from './paint-data-funnel.ts';
import { paintWaterfall } from './paint-data-waterfall.ts';
import { paintSunburst } from './paint-data-sunburst.ts';
import { paintTreemap } from './paint-data-treemap.ts';

export function paintDataChart(
  chart: Chart,
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
): void {
  const space = chart._space;
  const sheet = chart._sheet;
  const region: JsonRecord = space.chart.plotArea.plotAreaRegion;
  const layoutId = Number(region.series?.[0]?.layoutId ?? 0);
  ctx.clearRect(0, 0, width, height);
  const area: JsonRecord = space.spPr ?? {};
  ctx.fillStyle =
    resolveChartColor(area.solidFill ?? 'background 1 0', sheet, '#ffffff') ??
    '#ffffff';
  ctx.fillRect(0, 0, width, height);
  if (!sheet) return;
  const userBorderW =
    area.ln?.solidFill && Number(area.ln?.w) > 1 ? Number(area.ln.w) : 0;
  ctx.strokeStyle =
    resolveChartColor(area.ln?.solidFill ?? 'text 1 85', sheet, '#d9d9d9') ??
    '#d9d9d9';
  ctx.lineWidth = userBorderW > 0 ? userBorderW : 1;
  if (userBorderW > 0)
    ctx.strokeRect(
      userBorderW + 1.5,
      userBorderW + 1.5,
      Math.max(1, width - 3 - userBorderW * 2),
      Math.max(1, height - 3 - userBorderW * 2),
    );
  else ctx.strokeRect(0.5, 0.5, width - 1, height - 1);

  const titleInfo = getTitle(space, chart._loaded, (ref) =>
    resolveRefText(sheet, ref),
  );
  if (titleInfo.text) {
    ctx.font = `${Number(titleInfo.fontSize ?? 18.67)}px Calibri, "Segoe UI", Arial, sans-serif`;
    ctx.fillStyle =
      resolveChartColor(titleInfo.color, sheet, '#595959') ?? '#595959';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(titleInfo.text), width / 2, 15);
  }
  const dispBlanksAs = Number(space.chart.dispBlanksAs ?? 1);
  const data = readSeriesData(sheet, dataSeriesRefs(space), dispBlanksAs);
  const publicType = LAYOUT_PUBLIC_TYPE[layoutId] ?? 0;
  const legend = getLegend(space);
  switch (publicType) {
    case 53:
    case 55:
    case 56:
      paintColumnFallback(chart, ctx, width, height, data, publicType, legend);
      break;
    case 54:
      paintFunnel(ctx, width, height, data);
      break;
    case 59:
      paintWaterfall(ctx, width, height, data, region, legend);
      break;
    case 57:
      paintSunburst(ctx, width, height, data, region);
      break;
    case 58:
      paintTreemap(ctx, width, height, data, region, legend);
      break;
  }
}
