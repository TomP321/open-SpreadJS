import { readSeriesData } from './data.ts';
import type { JsonRecord } from './types.ts';
import { computeScale, formatAxisNumber } from './scale.ts';
import { AXIS_FONT, GRID, LABEL } from './paint-data-style.ts';
import type { Rect } from './paint-data-style.ts';
import { drawLegend } from './paint-data-legend.ts';

export function paintWaterfall(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  data: ReturnType<typeof readSeriesData>,
  region: JsonRecord,
  legend: JsonRecord,
): void {
  const values = data.series[0]?.values ?? [];
  let cum = 0;
  const steps: { from: number; to: number }[] = values.map((v) => {
    const from = cum;
    cum += Number(v ?? 0);
    return { from, to: cum };
  });
  const min = Math.min(0, ...steps.map((s) => Math.min(s.from, s.to)));
  const max = Math.max(...steps.map((s) => Math.max(s.from, s.to)), min + 1);
  // Trial: the running-total maximum sits exactly at the plot top and the
  // gridline list stops at the last whole unit below it.
  const scale = computeScale(min, max, { exactTop: true });
  const plot: Rect = {
    x: 28,
    y: 78,
    width: Math.max(10, width - 28 - 8),
    height: Math.max(10, 250 - 78),
  };
  // gridlines at whole units below the exact top (no left axis line).
  scale.ticks.forEach((tick) => {
    const ratio = (tick - scale.min) / (scale.max - scale.min);
    const y = plot.y + plot.height * (1 - ratio);
    ctx.strokeStyle = GRID;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(plot.x, Math.round(y) + 0.5);
    ctx.lineTo(plot.x + plot.width, Math.round(y) + 0.5);
    ctx.stroke();
    ctx.font = AXIS_FONT;
    ctx.fillStyle = LABEL;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(formatAxisNumber(tick), plot.x - 2, y);
  });
  const count = Math.max(1, steps.length);
  const band = plot.width * 0.75;
  const bandX = plot.x + (plot.width - band) / 2;
  const slot = band / count;
  const barW = slot / 1.5;
  const yOf = (v: number) =>
    plot.y + plot.height * (1 - (v - scale.min) / (scale.max - scale.min));
  steps.forEach((step, i) => {
    const x = bandX + slot * i + (slot - barW) / 2;
    const top = yOf(Math.max(step.from, step.to));
    const bot = yOf(Math.min(step.from, step.to));
    ctx.fillStyle = 'rgb(91,155,213)';
    ctx.fillRect(
      Math.round(x),
      Math.round(top),
      Math.round(barW),
      Math.max(1, Math.round(bot - top)),
    );
    // connector to the next bar at the running total level
    const next = steps[i + 1];
    if (next) {
      ctx.strokeStyle = GRID;
      ctx.lineWidth = 1;
      const y = Math.round(yOf(step.to)) + 0.5;
      ctx.beginPath();
      ctx.moveTo(x + barW, y);
      ctx.lineTo(bandX + slot * (i + 1) + (slot - barW) / 2, y);
      ctx.stroke();
    }
    ctx.font = AXIS_FONT;
    ctx.fillStyle = LABEL;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(
      String(data.categories[i] ?? ''),
      x + barW / 2,
      plot.y + plot.height + 8,
    );
  });
  void legend;
  drawLegend(
    ctx,
    width,
    height,
    [
      { name: 'Increase', color: 'rgb(91,155,213)' },
      { name: 'Decrease', color: 'rgb(237,125,49)' },
      { name: 'Total', color: 'rgb(165,165,165)' },
    ],
    1,
  );
}
