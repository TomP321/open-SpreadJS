import type { Record_ } from './sparkline-draw-options.ts';
import {
  flat,
  boolean,
  optional,
  DEFAULT_NEGATIVE,
} from './sparkline-draw-options.ts';
import { areaOf, ratio, box } from './sparkline-draw-geometry.ts';
export function drawCascade(
  ctx: CanvasRenderingContext2D,
  value: Record_,
  area: { x: number; y: number; w: number; h: number },
): void {
  const values = flat(value.points).filter((n): n is number => n !== null);
  if (!values.length) return;
  const vertical = boolean(value.vertical);
  const frame = areaOf(area.x, area.y, area.w, area.h);
  const pointIndex = optional(value.pointIndex) ?? -1;
  const running: number[] = [];
  let cursor = 0;
  values.forEach((item, index) => {
    if (index + 1 === pointIndex) running.push(item);
    else {
      cursor += item;
      running.push(cursor);
    }
  });
  const minimum = optional(value.minimum) ?? Math.min(0, ...running);
  const maximum = optional(value.maximum) ?? Math.max(...running);
  const positive = value.colorPositive
    ? String(value.colorPositive)
    : '#70ad47';
  const negative = value.colorNegative
    ? String(value.colorNegative)
    : DEFAULT_NEGATIVE;
  const totalColor = value.colorTotal ? String(value.colorTotal) : '#262626';
  const scaleEnd = maximum === minimum ? minimum + 1 : maximum;
  const at = (amount: number) =>
    vertical
      ? frame.y + frame.h - ratio(amount, minimum, scaleEnd) * frame.h
      : frame.x + ratio(amount, minimum, scaleEnd) * frame.w;
  const slot = (vertical ? frame.w : frame.h) / values.length;
  values.forEach((item, index) => {
    const isTotal = index + 1 === pointIndex;
    const start = isTotal ? 0 : (running[index - 1] ?? 0);
    const end = isTotal ? item : running[index]!;
    let color = totalColor;
    if (!isTotal) color = item >= 0 ? positive : negative;
    if (vertical) {
      const x = frame.x + index * slot + slot * 0.2;
      box(
        ctx,
        x,
        Math.max(at(start), at(end)),
        slot * 0.6,
        Math.max(1, Math.abs(at(end) - at(start))),
        color,
      );
    } else {
      const y = frame.y + index * slot + slot * 0.2;
      box(
        ctx,
        Math.min(at(start), at(end)),
        y,
        Math.max(1, Math.abs(at(end) - at(start))),
        slot * 0.6,
        color,
      );
    }
  });
}
