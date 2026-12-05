import type { Record_ } from './sparkline-draw-options.ts';
import {
  flat,
  boolean,
  schemeColors,
  optional,
} from './sparkline-draw-options.ts';
import { areaOf, box, line } from './sparkline-draw-geometry.ts';
import { resolveColor } from '../colors.ts';
export function drawPareto(
  ctx: CanvasRenderingContext2D,
  value: Record_,
  area: { x: number; y: number; w: number; h: number },
): void {
  const values = flat(value.points).filter((n): n is number => n !== null);
  if (!values.length) return;
  const vertical = boolean(value.vertical, true);
  const frame = areaOf(area.x, area.y, area.w, area.h);
  const colors = schemeColors(value.colorRange);
  const slot = (vertical ? frame.w : frame.h) / values.length;
  const barSize = optional(value.barSize) ?? 0.7;
  const max = Math.max(1, ...values.map(Math.abs));
  const highlight = optional(value.highlightPosition) ?? -1;
  values.forEach((item, index) => {
    const color =
      colors[index % Math.max(1, colors.length)] ||
      ['#4472c4', '#ed7d31', '#a5a5a5', '#ffc000', '#5b9bd5'][index % 5];
    const length = (Math.abs(item) / max) * (vertical ? frame.h : frame.w);
    if (vertical)
      box(
        ctx,
        frame.x + index * slot + (slot * (1 - barSize)) / 2,
        frame.y + frame.h - length,
        slot * barSize,
        length,
        index === highlight && value.color ? String(value.color) : color,
      );
    else
      box(
        ctx,
        frame.x,
        frame.y + index * slot + (slot * (1 - barSize)) / 2,
        length,
        slot * barSize,
        color,
      );
  });
  // Cumulative share of the total, drawn across the bars.
  const total = values.reduce((sum, item) => sum + Math.abs(item), 0) || 1;
  let running = 0;
  const fractions = values.map((item) => (running += Math.abs(item)) / total);
  ctx.strokeStyle = resolveColor(
    value.labelColor ? String(value.labelColor) : '#595959',
  );
  ctx.lineWidth = 1;
  ctx.beginPath();
  fractions.forEach((fraction, index) => {
    const along = vertical
      ? frame.x + (index + 0.5) * slot
      : frame.y + (index + 0.5) * slot;
    const across = vertical
      ? frame.y + frame.h - fraction * frame.h
      : frame.x + fraction * frame.w;
    if (index === 0) ctx.moveTo(along, across);
    else ctx.lineTo(along, across);
  });
  ctx.stroke();
  fractions.forEach((fraction, index) => {
    const along = vertical
      ? frame.x + (index + 0.5) * slot
      : frame.y + (index + 0.5) * slot;
    const across = vertical
      ? frame.y + frame.h - fraction * frame.h
      : frame.x + fraction * frame.w;
    ctx.fillStyle = resolveColor('#595959');
    ctx.beginPath();
    ctx.arc(along, across, 1.5, 0, Math.PI * 2);
    ctx.fill();
  });
  const targets: [unknown, unknown][] = [
    [value.target, value.targetColor ?? '#c00000'],
    [value.target2, value.target2Color ?? '#70ad47'],
  ];
  for (const [target, color] of targets) {
    const amount = optional(target);
    if (amount === undefined) continue;
    const fraction = amount > 1 ? amount / total : amount;
    const across = vertical
      ? frame.y + frame.h - fraction * frame.h
      : frame.x + fraction * frame.w;
    if (vertical)
      line(ctx, frame.x, across, frame.x + frame.w, across, String(color), 1);
    else
      line(ctx, across, frame.y, across, frame.y + frame.h, String(color), 1);
  }
}
