import type { Record_ } from './sparkline-draw-options.ts';
import { number, flat, schemeColors } from './sparkline-draw-options.ts';
import { areaOf, box, ratio } from './sparkline-draw-geometry.ts';
/** MONTHSPARKLINE: a week-by-week calendar grid coloured by the day values. */
export function drawMonth(
  ctx: CanvasRenderingContext2D,
  value: Record_,
  area: { x: number; y: number; w: number; h: number },
): void {
  const year = number(value.year),
    month = number(value.month) - 1;
  const days = new Date(year, month + 1, 0).getDate();
  const values = flat(value.values);
  if (!values.length) return;
  const frame = areaOf(area.x, area.y, area.w, area.h, 1);
  const size = Math.min(frame.w / 7, frame.h / Math.ceil(days / 7));
  const emptyColor =
    value.emptyColor === null || value.emptyColor === undefined
      ? undefined
      : String(value.emptyColor);
  const extra = schemeColors(value.colorRange);
  const palette = extra.length
    ? extra
    : [
        value.startColor ?? '#deebf7',
        value.middleColor ?? '#9dc3e6',
        value.endColor ?? '#2171b5',
      ].map(String);
  const numeric = values.filter((n): n is number => n !== null);
  const min = numeric.length ? Math.min(...numeric) : 0,
    max = numeric.length ? Math.max(...numeric) : 1;
  for (let day = 0; day < days; day++) {
    const x = frame.x + (day % 7) * size,
      y = frame.y + Math.floor(day / 7) * size;
    const amount = values[day];
    if (amount === null || amount === undefined) {
      if (emptyColor) box(ctx, x, y, size - 1, size - 1, emptyColor);
      continue;
    }
    const position = ratio(amount, min, max === min ? min + 1 : max);
    const color =
      palette[
        Math.min(
          palette.length - 1,
          Math.floor(position * (palette.length - 1) + 0.5),
        )
      ];
    box(ctx, x, y, size - 1, size - 1, color);
  }
}

/** YEARSPARKLINE: one thin bar per day across the cell, shaded by its value. */
export function drawYear(
  ctx: CanvasRenderingContext2D,
  value: Record_,
  area: { x: number; y: number; w: number; h: number },
): void {
  const year = number(value.year);
  const days =
    (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0 ? 366 : 365;
  const values = flat(value.values);
  if (!values.length) return;
  const frame = areaOf(area.x, area.y, area.w, area.h, 1);
  const numeric = values.filter((n): n is number => n !== null);
  const min = Math.min(0, ...numeric),
    max = Math.max(1, ...numeric);
  const scale = schemeColors(value.colorRange);
  const colors = scale.length
    ? scale
    : [
        value.startColor ?? '#c7e3f5',
        value.middleColor ?? '#6baed6',
        value.endColor ?? '#08519c',
      ].map(String);
  const emptyColor =
    value.emptyColor === null || value.emptyColor === undefined
      ? undefined
      : String(value.emptyColor);
  const slot = frame.w / days;
  for (let day = 0; day < days; day++) {
    const amount = values[day];
    const x = frame.x + day * slot;
    if (amount === null || amount === undefined) {
      if (emptyColor)
        box(
          ctx,
          x,
          frame.y + frame.h * 0.9,
          Math.max(1, slot - 0.4),
          frame.h * 0.1,
          emptyColor,
        );
      continue;
    }
    const position = ratio(amount, min, max === min ? max + 1 : max);
    const color =
      colors[
        Math.min(
          colors.length - 1,
          Math.max(0, Math.round(position * (colors.length - 1))),
        )
      ];
    const height = Math.max(1, frame.h * (0.15 + 0.85 * position));
    box(
      ctx,
      x,
      frame.y + frame.h - height,
      Math.max(1, slot - 0.4),
      height,
      color,
    );
  }
}
