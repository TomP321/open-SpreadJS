import type { BoundPlot } from './binding.ts';
import type { Rect, PlotStyle } from './paint-types.ts';
import { niceScale } from './paint-scale.ts';
import { inkWidth } from './paint-text.ts';
import { formatNumber } from './binding.ts';
import { DEFAULT_PALETTE } from './data-chart.ts';

export function paintScatterMarks(
  ctx: CanvasRenderingContext2D,
  bound: BoundPlot,
  area: Rect,
  type: string,
  palette: string[],
  style: PlotStyle,
  xs: number[],
  ys: number[],
  sizes: number[],
): void {
  const n = xs.length;
  // Trial-measured scatter axes: x spans min..max in up to ten intervals
  // (2..12 -> step 1), y is the regular six-interval ladder (0..12 -> 2).
  const scaleX = niceScale(
    Math.min(...xs),
    Math.max(...xs),
    10,
    [1, 2, 2.5, 5, 10],
    false,
  );
  const scaleY = niceScale(Math.min(...ys, 0), Math.max(...ys, 0));
  const yLabels = scaleY.ticks.map((t) => formatNumber(t));
  const yInk = Math.max(
    ...yLabels.map((t) => inkWidth(ctx, t, style.labelFont)),
  );
  // Same frame as the cartesian family (measured on the bubble crop, box
  // coords gridlines [34,455]x[12,266]; our canvas sits 4 px inside):
  const left = area.x + 14 + yInk + 4;
  const plot: Rect = {
    x: left,
    y: area.y + 8,
    width: Math.max(20, area.x + area.width - 3 - left),
    height: Math.max(20, area.y + area.height - 38 - (area.y + 8)),
  };
  // Grid + labels (trial: light gridlines on every x tick and on every y tick
  // above the minimum; the y minimum is the dark bottom axis line).
  ctx.strokeStyle = style.gridColor;
  ctx.fillStyle = style.labelColor;
  ctx.font = style.labelFont;
  ctx.lineWidth = 1;
  for (const tick of scaleY.ticks.slice(1)) {
    const y =
      plot.y +
      plot.height -
      ((tick - scaleY.min) / (scaleY.max - scaleY.min || 1)) * plot.height;
    ctx.beginPath();
    ctx.moveTo(plot.x, Math.round(y) + 0.5);
    ctx.lineTo(plot.x + plot.width, Math.round(y) + 0.5);
    ctx.stroke();
  }
  for (const tick of scaleX.ticks) {
    const x =
      plot.x +
      ((tick - scaleX.min) / (scaleX.max - scaleX.min || 1)) * plot.width;
    ctx.beginPath();
    ctx.moveTo(Math.round(x) + 0.5, plot.y);
    ctx.lineTo(Math.round(x) + 0.5, plot.y + plot.height);
    ctx.stroke();
  }
  for (const tick of scaleY.ticks) {
    const y =
      plot.y +
      plot.height -
      ((tick - scaleY.min) / (scaleY.max - scaleY.min || 1)) * plot.height;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(formatNumber(tick), plot.x - 4, y);
  }
  for (const tick of scaleX.ticks) {
    const x =
      plot.x +
      ((tick - scaleX.min) / (scaleX.max - scaleX.min || 1)) * plot.width;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(formatNumber(tick), x, plot.y + plot.height + 13);
  }
  ctx.strokeStyle = '#a6a6a6';
  ctx.beginPath();
  ctx.moveTo(plot.x, Math.round(plot.y + plot.height) + 0.5);
  ctx.lineTo(plot.x + plot.width, Math.round(plot.y + plot.height) + 0.5);
  ctx.stroke();
  ctx.strokeStyle = style.gridColor;
  // Marks.
  const color = palette[0] ?? DEFAULT_PALETTE[0];
  const bubble = /bubble/i.test(type);
  const maxSize = Math.max(...sizes, 1);
  for (let i = 0; i < n; i++) {
    const x =
      plot.x +
      ((xs[i]! - scaleX.min) / (scaleX.max - scaleX.min || 1)) * plot.width;
    const y =
      plot.y +
      plot.height -
      ((ys[i]! - scaleY.min) / (scaleY.max - scaleY.min || 1)) * plot.height;
    ctx.fillStyle = color;
    ctx.beginPath();
    // Trial-measured bubble radius: four buckets of 5 px by size value
    // (sizes 12/18/20/26/30/35/40/48 -> 5/10/10/15/15/15/20/20 px).
    const radius =
      bubble && sizes.length
        ? 5 * Math.max(1, Math.ceil(sizes[i]! / (maxSize / 4)))
        : 3.5;
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  void bound;
}
