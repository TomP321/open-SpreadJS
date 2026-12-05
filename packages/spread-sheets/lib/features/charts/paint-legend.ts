import type { PaintContext } from './paint.ts';
import type { JsonRecord } from './types.ts';
import type { LegendEntry } from './paint-legend-entries.ts';
import { resolveChartColor } from './colors-resolve.ts';
import { drawLegendIcon } from './paint-legend-icon.ts';

/** Legend icon+label for one series or trendline (trendline entries carry a dash pattern). */

export function drawLegend(
  pc: PaintContext,
  legendInfo: JsonRecord,
  entries: LegendEntry[],
): void {
  if (legendInfo.visible === false || !entries.length) return;
  const { ctx, layout } = pc;
  const band = layout.legend;
  if (!band) return;
  const position = Number(legendInfo.position ?? 4);
  const fontSize = Number(legendInfo.fontSize ?? 12);
  ctx.font = `${fontSize}px Calibri, "Segoe UI", Arial, sans-serif`;
  const color =
    resolveChartColor(legendInfo.color, pc.sheet, '#595959') ?? '#595959';
  const backColor =
    legendInfo.backColor && legendInfo.backColor !== ''
      ? resolveChartColor(legendInfo.backColor, pc.sheet, '')
      : '';
  const box = (x0: number, x1: number, cy: number): void => {
    if (!backColor) return;
    ctx.fillStyle = String(backColor);
    ctx.fillRect(x0 - 6, cy - fontSize * 0.9, x1 - x0 + 12, fontSize * 1.8);
  };
  const radarFilledLegend = (
    pc.chart._space.chart.plotArea?.chartGroups ?? []
  ).some(
    (g: JsonRecord) => Number(g.chartType) === 2 && Number(g.radarStyle) === 2,
  );
  const icon = (x: number, y: number, entry: LegendEntry): void =>
    drawLegendIcon(ctx, x, y, entry, radarFilledLegend);
  const advance = (entry: LegendEntry): number => {
    if (entry.dash || entry.kind === 'line' || entry.kind === 'radar')
      return 24;
    if (entry.kind === 'scatter') return 15;
    if (entry.kind === 'bubble') return 13;
    return 14;
  };
  const widthOf = (entry: LegendEntry): number =>
    ctx.measureText(entry.name).width + advance(entry);
  if (position === 3) {
    // Trial stacks the left legend from the plot bottom upward (pitch ~28.5).
    const pitch = 28.5;
    let y = Math.max(
      band.y + 2,
      pc.layout.plot.y +
        pc.layout.plot.height -
        14 -
        (entries.length - 1) * pitch,
    );
    for (const entry of entries) {
      icon(band.x + 2, y + 1, entry);
      ctx.fillStyle = color;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(entry.name, band.x + 18, y + 6);
      y += pitch;
    }
    return;
  }
  if (position === 2 || position === 5) {
    const width = Math.max(...entries.map(widthOf));
    let y = band.y + 2;
    for (const entry of entries) {
      icon(band.x + 2, y + 1, entry);
      ctx.fillStyle = color;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(entry.name, band.x + 18, y + 6);
      y += 27.5;
    }
    void width;
    return;
  }
  const total = entries.reduce((sum, entry) => sum + widthOf(entry) + 10, -10);
  const centerY = band.y + band.height / 2;
  let x = band.x + Math.max(0, (band.width - total) / 2);
  if (position === 4 || position === 1) box(x, x + total, centerY);
  for (const entry of entries) {
    icon(x, centerY - 5, entry);
    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(entry.name, x + advance(entry), centerY);
    x += widthOf(entry) + 10;
  }
}
