import type { Record_ } from './sparkline-draw-options.ts';
import {
  number,
  boolean,
  optional,
  schemeColors,
  DEFAULT_NEGATIVE,
  flat,
} from './sparkline-draw-options.ts';
import { areaOf, ratio, box, line, range } from './sparkline-draw-geometry.ts';
import { resolveColor } from '../colors.ts';
export function drawVari(
  ctx: CanvasRenderingContext2D,
  value: Record_,
  area: { x: number; y: number; w: number; h: number },
): void {
  const variance = number(value.variance),
    reference = number(value.reference, 0);
  const vertical = boolean(value.vertical, true);
  const mini = optional(value.mini) ?? Math.min(0, reference, variance);
  const maxi =
    optional(value.maxi) ??
    Math.max(reference + Math.abs(variance), reference, variance, 1);
  const frame = areaOf(area.x, area.y, area.w, area.h, 1);
  const colors = schemeColors(value.colorScheme);
  const positive = value.colorPositive
    ? String(value.colorPositive)
    : (colors[0] ?? '#70ad47');
  const negative = value.colorNegative
    ? String(value.colorNegative)
    : (colors[1] ?? DEFAULT_NEGATIVE);
  const scaleEnd = maxi === mini ? mini + 1 : maxi;
  const at = (amount: number) =>
    vertical
      ? frame.x + ratio(amount, mini, scaleEnd) * frame.w
      : frame.y + frame.h - ratio(amount, mini, scaleEnd) * frame.h;
  const thickness = (vertical ? frame.h : frame.w) * 0.5;
  const cross = vertical
    ? frame.y + (frame.h - thickness) / 2
    : frame.x + (frame.w - thickness) / 2;
  const from = at(reference),
    to = at(reference + variance);
  if (vertical)
    box(
      ctx,
      Math.min(from, to),
      cross,
      Math.abs(to - from),
      thickness,
      variance >= 0 ? positive : negative,
    );
  else
    box(
      ctx,
      cross,
      Math.min(from, to),
      thickness,
      Math.abs(from - to),
      variance >= 0 ? positive : negative,
    );
  if (vertical)
    line(ctx, from, cross - 2, from, cross + thickness + 2, '#404040', 1);
  else line(ctx, cross - 2, from, cross + thickness + 2, from, '#404040', 1);
  const mark = optional(value.mark);
  if (mark !== undefined) {
    if (vertical)
      line(
        ctx,
        at(mark),
        cross - 4,
        at(mark),
        cross + thickness + 4,
        '#000000',
        1,
      );
    else
      line(
        ctx,
        cross - 4,
        at(mark),
        cross + thickness + 4,
        at(mark),
        '#000000',
        1,
      );
  }
  const tick = optional(value.tickUnit);
  if (tick !== undefined && tick > 0) {
    for (let amount = mini; amount <= maxi; amount += tick) {
      if (vertical)
        line(
          ctx,
          at(amount),
          cross - 1,
          at(amount),
          cross + thickness + 1,
          '#d9d9d9',
          1,
        );
      else
        line(
          ctx,
          cross - 1,
          at(amount),
          cross + thickness + 1,
          at(amount),
          '#d9d9d9',
          1,
        );
    }
  }
}

export function drawLollipop(
  ctx: CanvasRenderingContext2D,
  value: Record_,
  area: { x: number; y: number; w: number; h: number },
): void {
  const planned = flat(value.plannedValue),
    actual = flat(value.actualValue);
  const count = Math.min(planned.length, actual.length);
  if (!count) return;
  const span = range([...planned, ...actual]);
  const mini = optional(value.mini) ?? span.min;
  const maxi = optional(value.maxi) ?? span.max;
  const frame = areaOf(area.x, area.y, area.w, area.h);
  const slot = frame.h / count;
  const positive = value.colorPositive
    ? String(value.colorPositive)
    : '#70ad47';
  const negative = value.colorNegative
    ? String(value.colorNegative)
    : DEFAULT_NEGATIVE;
  const stem = value.lollipopHeaderColor
    ? String(value.lollipopHeaderColor)
    : '#a6a6a6';
  const zero = number(value.reference, 0);
  const at = (amount: number) =>
    frame.x + ratio(amount, mini, maxi === mini ? mini + 1 : maxi) * frame.w;
  const axis = at(boolean(value.absolute) ? 0 : zero);
  for (let i = 0; i < count; i++) {
    const centerY = frame.y + (i + 0.5) * slot;
    const plannedValue = planned[i],
      actualValue = actual[i];
    if (plannedValue !== null)
      line(ctx, axis, centerY, at(plannedValue), centerY, stem, 2);
    if (actualValue === null) continue;
    const difference = plannedValue === null ? 0 : actualValue - plannedValue;
    const color =
      boolean(value.absolute) || difference >= 0 ? positive : negative;
    if (plannedValue !== null && difference !== 0)
      line(ctx, at(plannedValue), centerY, at(actualValue), centerY, color, 1);
    ctx.fillStyle = resolveColor(color);
    ctx.beginPath();
    ctx.arc(at(actualValue), centerY, Math.min(3, slot / 3), 0, Math.PI * 2);
    ctx.fill();
  }
}
