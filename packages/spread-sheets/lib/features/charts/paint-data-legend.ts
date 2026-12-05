import type { Chart } from './chart.ts';
import { readSeriesData } from './data.ts';
import { resolveChartColor } from './colors-resolve.ts';
import { DEFAULT_COLOR_LIST } from './color-schemes.ts';
import { LABEL, LEGEND_FONT } from './paint-data-style.ts';

export function legendEntriesFor(
  chart: Chart,
  data: ReturnType<typeof readSeriesData>,
  publicType: number,
): { name: string; color: string | null }[] {
  const single = publicType === 53;
  const series = single ? data.series.slice(0, 1) : data.series;
  return series.map((ser, i) => ({
    name: ser.name || `Series ${i + 1}`,
    color: resolveChartColor(
      single ? 'accent 1 0' : DEFAULT_COLOR_LIST[i % DEFAULT_COLOR_LIST.length],
      chart._sheet,
      '#4472c4',
    ),
  }));
}

export function drawLegend(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  entries: { name: string; color: string | null }[],
  position: number,
): void {
  if (!entries.length) return;
  ctx.font = LEGEND_FONT;
  const total = entries.reduce(
    (sum, entry) => sum + ctx.measureText(entry.name).width + 24,
    -10,
  );
  const centerY = position === 1 ? 54 : height - 26;
  let x = Math.max(0, (width - total) / 2);
  for (const entry of entries) {
    ctx.fillStyle = entry.color ?? '#4472c4';
    ctx.fillRect(x, centerY - 5, 10, 10);
    ctx.fillStyle = LABEL;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(entry.name, x + 14, centerY);
    x += ctx.measureText(entry.name).width + 24;
  }
}
