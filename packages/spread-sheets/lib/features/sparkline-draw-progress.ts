import type { Record_ } from './sparkline-draw-options.ts';
import { number, DEFAULT_SERIES } from './sparkline-draw-options.ts';
import { areaOf, box } from './sparkline-draw-geometry.ts';
import { resolveColor } from '../colors.ts';
export function drawProgress(
  ctx: CanvasRenderingContext2D,
  value: Record_,
  area: { x: number; y: number; w: number; h: number },
): void {
  const fraction = Math.max(0, Math.min(1, number(value.progress)));
  const mode = number(value.mode, 0);
  const frame = areaOf(area.x, area.y, area.w, area.h);
  const barColor = value.barColor ? String(value.barColor) : DEFAULT_SERIES;
  const bandColor = value.bandColor ? String(value.bandColor) : '#d9d9d9';
  if (mode === 1) {
    const radius = Math.min(frame.w, frame.h) / 2;
    const cx = frame.x + frame.w / 2,
      cy = frame.y + frame.h / 2;
    ctx.fillStyle = resolveColor(bandColor);
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = resolveColor(barColor);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(
      cx,
      cy,
      radius,
      -Math.PI / 2,
      -Math.PI / 2 + fraction * Math.PI * 2,
    );
    ctx.closePath();
    ctx.fill();
    return;
  }
  const thickness = Math.min(frame.h * 0.45, 8);
  const y = frame.y + (frame.h - thickness) / 2;
  box(ctx, frame.x, y, frame.w, thickness, bandColor);
  box(ctx, frame.x, y, frame.w * fraction, thickness, barColor);
}
