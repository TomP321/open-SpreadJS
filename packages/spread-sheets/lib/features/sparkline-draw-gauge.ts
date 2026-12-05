import { asRecord } from '../object-access.ts';
import type { Record_ } from './sparkline-draw-options.ts';
import {
  number,
  optional,
  DEFAULT_SERIES,
  boolean,
} from './sparkline-draw-options.ts';
import { areaOf } from './sparkline-draw-geometry.ts';
import { resolveColor } from '../colors.ts';
export function drawGauge(
  ctx: CanvasRenderingContext2D,
  value: Record_,
  area: { x: number; y: number; w: number; h: number },
): void {
  const option = (key: string): { value: number; label: unknown } => {
    const entry = asRecord(value[key]);
    return { value: number(entry?.value), label: entry?.label };
  };
  const min = option('minValueOption'),
    max = option('maxValueOption');
  const current = option('currentValueOption'),
    target = option('targetValueOption');
  const frame = areaOf(area.x, area.y, area.w, area.h);
  // The trial's own defaults are a -90..90 degree sweep (a right-facing half circle).
  const minAngle = number(value.minAngle, -90),
    maxAngle = number(value.maxAngle, 90);
  const radiusRatio = optional(value.radiusRatio) ?? 0;
  const radius =
    radiusRatio > 0
      ? Math.min(frame.w, frame.h) * radiusRatio
      : Math.min(frame.w * 0.9, frame.h * 2);
  const cx = frame.x + frame.w / 2,
    cy = frame.y + frame.h * (minAngle < 0 && maxAngle > 0 ? 0.5 : 1);
  const from = ((minAngle - 90) * Math.PI) / 180,
    to = ((maxAngle - 90) * Math.PI) / 180;
  const scale = max.value === min.value ? 1 : max.value - min.value;
  const angle = (amount: number) =>
    from + ((amount - min.value) / scale) * (to - from);
  const weight = Math.max(3, radius * 0.25);
  const arc = (start: number, end: number, color: string) => {
    ctx.strokeStyle = resolveColor(color);
    ctx.lineWidth = weight;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, angle(start), angle(end));
    ctx.stroke();
  };
  // The recorder supplies range records; retain the existing array-only check.
  const ranges = (Array.isArray(value.ranges) ? value.ranges : []) as Record_[];
  if (ranges.length) {
    for (const entry of ranges)
      arc(
        number(entry.start),
        number(entry.end),
        String(entry.color ?? DEFAULT_SERIES),
      );
  } else {
    arc(min.value, (min.value + max.value) / 2, '#70ad47');
    arc((min.value + max.value) / 2, max.value, '#c00000');
  }
  ctx.strokeStyle = resolveColor('#404040');
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(
    cx + Math.cos(angle(current.value)) * radius,
    cy + Math.sin(angle(current.value)) * radius,
  );
  ctx.stroke();
  ctx.strokeStyle = resolveColor('#000000');
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(
    cx + Math.cos(angle(target.value)) * (radius - 4),
    cy + Math.sin(angle(target.value)) * (radius - 4),
  );
  ctx.lineTo(
    cx + Math.cos(angle(target.value)) * (radius + 4),
    cy + Math.sin(angle(target.value)) * (radius + 4),
  );
  ctx.stroke();
  if (boolean(value.showLabel, true)) {
    ctx.fillStyle = resolveColor('#404040');
    ctx.textAlign = 'center';
    ctx.font = '12px Calibri, Arial, sans-serif';
    ctx.fillText(String(min.label ?? min.value), cx - radius, cy + 12);
    ctx.fillText(String(max.label ?? max.value), cx + radius, cy + 12);
    ctx.font = '16px Calibri, Arial, sans-serif';
    ctx.fillText(String(target.label ?? target.value), cx, cy - radius - 2);
    ctx.font = 'bold 22px Calibri, Arial, sans-serif';
    ctx.fillText(String(current.label ?? current.value), cx, cy + 22);
  }
}
