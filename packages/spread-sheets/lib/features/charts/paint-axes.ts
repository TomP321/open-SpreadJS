import type { PaintContext } from './paint.ts';
import type { JsonRecord } from './types.ts';
import { resolveChartColor } from './colors-resolve.ts';
import type { AxisFont } from './paint-axis-style.ts';
import { drawValueGrid } from './paint-axis-grid.ts';
import { drawAxisLines } from './paint-axis-lines.ts';
import { drawCategoryLabels } from './paint-axis-categories.ts';
import { drawAxisTitles } from './paint-axis-titles.ts';
import type { Rect } from './layout.ts';

export function drawAxes(
  pc: PaintContext,
  axesInfo: JsonRecord,
  valueLabels: string[],
): void {
  const { ctx, layout, model } = pc;
  const primary = model.groups[0];
  if (!primary || primary.kind === 'pie' || primary.kind === 'doughnut') return;
  // Radar draws its own rings, spoke labels and outer categories in paint-series.
  if (primary.kind === 'radar') return;
  const horizontal = primary.horizontal;
  const gridColor =
    resolveChartColor(
      model.valueAxis?.majorGridlines?.spPr?.ln?.solidFill ??
        'rgb(217,217,217)',
      pc.sheet,
      '#d9d9d9',
    ) ?? '#d9d9d9';
  const labelColor =
    resolveChartColor('text 1 35', pc.sheet, '#595959') ?? '#595959';
  const plot = primary.kind === 'line' ? layout.plotLine : layout.plot;
  drawPlotArea(pc, plot);
  const scale = model.scale;
  const showValues = axesInfo.primaryValue?.visible !== false;
  const showCategories = axesInfo.primaryCategory?.visible !== false;
  const majorVisible = model.valueAxis?.majorGridlines !== undefined;
  const minorGrid: JsonRecord | undefined = model.valueAxis?.minorGridlines;
  const minorColor =
    resolveChartColor(
      minorGrid?.spPr?.ln?.solidFill ?? 'rgb(242,242,242)',
      pc.sheet,
      '#f2f2f2',
    ) ?? '#f2f2f2';
  // Value/category label fonts follow the axis txPr (trial `style` option).
  const axisFont = (
    axis: JsonRecord | null | undefined,
    fallbackSize: number,
  ): AxisFont => {
    const rPr: JsonRecord = axis?.txPr?.p?.[0]?.elements?.[0]?.rPr ?? {};
    const size = Number(rPr.sz ?? fallbackSize);
    // ChartSpace stores RGB channels as an array; keep the raw join without coercion or validation.
    const color = rPr.solidFill?.srgbClr
      ? `rgb(${(rPr.solidFill.srgbClr.val as number[]).join(',')})`
      : labelColor;
    return { font: `${size}px Calibri, "Segoe UI", Arial, sans-serif`, color };
  };
  const valueFont = axisFont(model.valueAxis, 12);
  const catFont = axisFont(model.categoryAxis, 12);
  drawValueGrid(
    pc,
    plot,
    horizontal,
    scale,
    majorVisible,
    gridColor,
    minorGrid,
    minorColor,
    showValues,
    valueLabels,
    valueFont,
  );
  drawAxisLines(pc, plot, horizontal, axesInfo, labelColor);
  if (
    drawCategoryLabels(
      pc,
      plot,
      primary,
      horizontal,
      showCategories,
      catFont,
      labelColor,
    )
  )
    return;
  drawAxisTitles(
    ctx,
    plot,
    axesInfo,
    showValues,
    showCategories,
    horizontal,
    valueFont,
    catFont,
  );
}

function drawPlotArea(pc: PaintContext, plot: Rect): void {
  const { ctx } = pc;
  // plotArea fill / border (set through `plotArea()`).
  const paSp: JsonRecord = pc.chart._space.chart.plotArea?.spPr ?? {};
  if (paSp.solidFill) {
    const fill = resolveChartColor(paSp.solidFill, pc.sheet, '') ?? '';
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fillRect(plot.x, plot.y, plot.width, plot.height);
    }
  }
  if (paSp.ln?.solidFill) {
    ctx.strokeStyle =
      resolveChartColor(paSp.ln.solidFill, pc.sheet, '#d9d9d9') ?? '#d9d9d9';
    ctx.lineWidth = Math.max(1, Number(paSp.ln.w ?? 1));
    ctx.strokeRect(
      plot.x + 0.5,
      plot.y + 0.5,
      Math.max(1, plot.width - 1),
      Math.max(1, plot.height - 1),
    );
  }
}
