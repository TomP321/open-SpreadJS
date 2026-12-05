import { readSeriesData } from './data.ts';
import type { JsonRecord } from './types.ts';
import { cssOf } from './paint-data-style.ts';
import type { Rect } from './paint-data-style.ts';
import { drawLegend } from './paint-data-legend.ts';

export function paintTreemap(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  data: ReturnType<typeof readSeriesData>,
  region: JsonRecord,
  legend: JsonRecord,
): void {
  const values = data.series[0]?.values ?? [];
  const dataPoints: JsonRecord[] = region.series?.[0]?.dataPt ?? [];
  const items = data.categories
    .map((label, i) => ({
      label: String(label),
      value: Math.max(0, Number(values[i] ?? 0)),
      color: dataPoints[i]?.spPr?.solidFill
        ? cssOf(dataPoints[i].spPr.solidFill)
        : 'rgb(91,155,213)',
    }))
    .filter((it) => it.value > 0)
    .sort((a, b) => b.value - a.value);
  const total = items.reduce((sum, it) => sum + it.value, 0) || 1;
  const plot: Rect = {
    x: 6,
    y: 79,
    width: Math.max(10, width - 6 - 9),
    height: Math.max(10, height - 4 - 79),
  };
  let x = plot.x;
  items.forEach((it) => {
    const w = (it.value / total) * plot.width;
    ctx.fillStyle = it.color;
    ctx.fillRect(x, plot.y, w, plot.height);
    // Trial: the white cell borders are 2 px strokes ON the cell edges.
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, plot.y, w, plot.height);
    ctx.font = '12px Calibri, "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(it.label, x + 7, plot.y + plot.height - 12);
    x += w;
  });
  void legend;
  // Legend lists the categories in sorted (descending) order.
  drawLegend(
    ctx,
    width,
    height,
    items.map((it) => ({ name: it.label, color: it.color })),
    1,
  );
}
