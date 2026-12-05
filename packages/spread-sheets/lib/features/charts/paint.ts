/**
 * Chart painting: frame, title, legend, axes and series on the chart canvas.
 * All geometry and colours are measured from the trial (black-box); every
 * glyph is drawn by our own code.
 */

import type { Chart } from './chart.ts';
import type { ChartLayout } from './layout.ts';
import { buildPaintModel } from './paint-model.ts';
import type { PaintModel, PaintSeries } from './paint-model.ts';
import { paintDataChart } from './paint-data-charts.ts';
import type { JsonRecord } from './types.ts';
import { resolveChartColor } from './colors-resolve.ts';
import { getAxes, getLegend, getTitle } from './accessors.ts';
import { resolveRefText } from './data.ts';
import { legendEntriesFor } from './paint-legend-entries.ts';
import { valueLabelStrings } from './paint-axis-style.ts';
import { chartPaintLayout } from './paint-chart-layout.ts';
import { drawAxes } from './paint-axes.ts';
import { drawGroup } from './paint-series.ts';
import { drawLegend } from './paint-legend.ts';

export interface PaintContext {
  ctx: CanvasRenderingContext2D;
  chart: Chart;
  layout: ChartLayout;
  model: PaintModel;
  sheet: NonNullable<Chart['_sheet']>;
}

export function paintChart(
  chart: Chart,
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
): void {
  const sheet = chart._sheet;
  ctx.clearRect(0, 0, width, height);
  const space = chart._space;
  if (space.chart?.plotArea?.plotAreaRegion) {
    paintDataChart(chart, ctx, width, height);
    return;
  }
  const area: JsonRecord = space.spPr ?? {};
  const background =
    resolveChartColor(area.solidFill ?? 'background 1 0', sheet, '#ffffff') ??
    '#ffffff';
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, width, height);
  if (!sheet) return;
  const model = buildPaintModel(chart, sheet);
  const primary = model.groups[0];
  const horizontal = !!primary?.horizontal;
  const titleInfo = getTitle(space, chart._loaded, (ref) =>
    resolveRefText(sheet, ref),
  );
  const legendInfo = getLegend(space);
  const axesInfo = getAxes(space);
  const legendEntries = legendEntriesFor(chart, model);
  // A user-set chartArea border of width w shifts the whole drawing inward
  // by w px and strokes the frame with that width (trial-measured).
  const userBorderW =
    area.ln?.solidFill && Number(area.ln?.w) > 1 ? Number(area.ln.w) : 0;
  const valueLabels = valueLabelStrings(model, horizontal);
  const layout = chartPaintLayout(
    ctx,
    width,
    height,
    model,
    primary,
    horizontal,
    titleInfo,
    legendInfo,
    axesInfo,
    legendEntries,
    valueLabels,
    userBorderW,
  );
  // chart area border (TASK 54 canvas probe `.probe/t54/probe-t54-canvas54.json`: the trial
  // strokes the frame as a w-wide line hugging the box [x-1..x+w-2] — canvas coords [0, w)).
  const borderColor =
    resolveChartColor(area.ln?.solidFill ?? 'text 1 85', sheet, '#d9d9d9') ??
    '#d9d9d9';
  ctx.strokeStyle = borderColor;
  const borderW = userBorderW > 0 ? userBorderW : 1;
  ctx.lineWidth = borderW;
  ctx.strokeRect(
    borderW / 2,
    borderW / 2,
    Math.max(1, width - borderW),
    Math.max(1, height - borderW),
  );
  // The chart canvas element is anchored at (x-1, y-1) (trial frame box, see chart.ts), while
  // all content keeps the chart-rect coordinate system the trial uses: shift it +1 to undo the
  // canvas shift. (Measured: trial plot = rect + 23.35..398 on the 420x280 reference.)
  ctx.save();
  ctx.translate(1, 1);
  // title
  if (titleInfo.text) {
    ctx.font = `${Number(titleInfo.fontSize ?? 18.67)}px Calibri, "Segoe UI", Arial, sans-serif`;
    ctx.fillStyle =
      resolveChartColor(titleInfo.color, sheet, '#595959') ?? '#595959';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      String(titleInfo.text),
      width / 2,
      (layout.title?.y ?? 0) + (layout.title?.height ?? 0) / 2,
    );
  }
  const pc: PaintContext = { ctx, chart, layout, model, sheet };
  drawAxes(pc, axesInfo, valueLabels);
  for (const group of model.groups) drawGroup(pc, group);
  drawLegend(pc, legendInfo, legendEntries);
  ctx.restore();
}

export type { PaintSeries };

export { valueLabelStrings } from './paint-axis-style.ts';
