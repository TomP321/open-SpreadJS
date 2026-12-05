import type { Record_ } from './sparkline-draw-options.ts';
import {
  flat,
  boolean,
  optional,
  schemeColors,
  DEFAULT_SERIES,
  number,
} from './sparkline-draw-options.ts';
import { areaOf, ratio, box, line } from './sparkline-draw-geometry.ts';
import { resolveColor } from '../colors.ts';
export function drawBoxPlot(
  ctx: CanvasRenderingContext2D,
  value: Record_,
  area: { x: number; y: number; w: number; h: number },
): void {
  const points = flat(value.points).filter((n): n is number => n !== null);
  if (points.length < 2) return;
  const vertical = boolean(value.vertical);
  const frame = areaOf(area.x, area.y, area.w, area.h, 3);
  // The trial computes the quartiles, the 2%/98% limits and the standard
  // deviation into the cell value; the box class selects the whisker ends.
  const kind = String(value.boxPlotClass ?? '5ns');
  const sorted = [...points].sort((a, b) => a - b);
  const q1 = optional(value.q1) ?? sorted[0]!;
  const q3 = optional(value.q3) ?? sorted[sorted.length - 1]!;
  const median =
    optional(value.median) ?? sorted[Math.floor((sorted.length - 1) / 2)]!;
  const low =
    kind === '5ns' ? sorted[0]! : (optional(value.perc02) ?? sorted[0]!);
  const high =
    kind === '5ns'
      ? sorted[sorted.length - 1]!
      : (optional(value.perc98) ?? sorted[sorted.length - 1]!);
  const mini = optional(value.scaleStart) ?? low;
  const maxi = optional(value.scaleEnd) ?? high;
  const scaleEnd = maxi === mini ? mini + 1 : maxi;
  const at = (amount: number) =>
    vertical
      ? frame.x + ratio(amount, mini, scaleEnd) * frame.w
      : frame.y + frame.h - ratio(amount, mini, scaleEnd) * frame.h;
  const colors = schemeColors(value.colorScheme);
  const boxColor = colors[0] ?? DEFAULT_SERIES;
  const ink = colors[1] ?? '#000000';
  const thickness = (vertical ? frame.h : frame.w) * 0.45;
  const cross = vertical
    ? frame.y + (frame.h - thickness) / 2
    : frame.x + (frame.w - thickness) / 2;
  if (
    value.acceptableStart !== null &&
    value.acceptableStart !== undefined &&
    value.acceptableEnd !== null &&
    value.acceptableEnd !== undefined
  ) {
    ctx.save();
    ctx.globalAlpha = 0.18;
    const start = number(value.acceptableStart),
      end = number(value.acceptableEnd);
    if (vertical)
      box(ctx, at(start), frame.y, at(end) - at(start), frame.h, '#70ad47');
    else box(ctx, frame.x, at(end), frame.w, at(start) - at(end), '#70ad47');
    ctx.restore();
  }
  if (vertical) {
    line(ctx, at(low), at(median), at(q1), at(median), ink, 1);
    line(ctx, at(q3), at(median), at(high), at(median), ink, 1);
    line(
      ctx,
      at(low),
      at(median) - thickness / 4,
      at(low),
      at(median) + thickness / 4,
      ink,
      1,
    );
    line(
      ctx,
      at(high),
      at(median) - thickness / 4,
      at(high),
      at(median) + thickness / 4,
      ink,
      1,
    );
    ctx.save();
    ctx.globalAlpha = number(value.style) === 1 ? 1 : 0.35;
    box(ctx, at(q1), cross, at(q3) - at(q1), thickness, boxColor);
    ctx.restore();
    ctx.strokeStyle = resolveColor(ink);
    ctx.lineWidth = 1;
    ctx.strokeRect(
      Math.round(at(q1)) + 0.5,
      Math.round(cross) + 0.5,
      Math.max(1, Math.round(at(q3) - at(q1))),
      Math.round(thickness),
    );
    line(ctx, at(median), cross, at(median), cross + thickness, '#ffffff', 2);
    if (boolean(value.showAverage)) {
      const average = points.reduce((sum, n) => sum + n, 0) / points.length;
      const cx = at(average),
        cy = cross + thickness / 2,
        radius = Math.min(4, thickness / 3);
      ctx.strokeStyle = resolveColor('#000000');
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - radius, cy);
      ctx.lineTo(cx, cy - radius);
      ctx.lineTo(cx + radius, cy);
      ctx.lineTo(cx, cy + radius);
      ctx.closePath();
      ctx.stroke();
    }
  } else {
    line(ctx, at(q1), at(median), at(low), at(median), ink, 1);
    line(ctx, at(high), at(median), at(q3), at(median), ink, 1);
    line(
      ctx,
      at(low),
      cross - thickness / 4,
      at(low),
      cross + thickness / 4,
      ink,
      1,
    );
    line(
      ctx,
      at(high),
      cross - thickness / 4,
      at(high),
      cross + thickness / 4,
      ink,
      1,
    );
    ctx.save();
    ctx.globalAlpha = number(value.style) === 1 ? 1 : 0.35;
    box(ctx, cross, at(q3), thickness, at(q1) - at(q3), boxColor);
    ctx.restore();
    ctx.strokeStyle = resolveColor(ink);
    ctx.lineWidth = 1;
    ctx.strokeRect(
      Math.round(cross) + 0.5,
      Math.round(at(q3)) + 0.5,
      Math.round(thickness),
      Math.max(1, Math.round(at(q1) - at(q3))),
    );
    line(ctx, cross, at(median), cross + thickness, at(median), '#ffffff', 2);
    if (boolean(value.showAverage)) {
      const average = points.reduce((sum, n) => sum + n, 0) / points.length;
      const cx = cross + thickness / 2,
        cy = at(average),
        radius = Math.min(4, thickness / 3);
      ctx.strokeStyle = resolveColor('#000000');
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - radius, cy);
      ctx.lineTo(cx, cy - radius);
      ctx.lineTo(cx + radius, cy);
      ctx.lineTo(cx, cy + radius);
      ctx.closePath();
      ctx.stroke();
    }
  }
}
