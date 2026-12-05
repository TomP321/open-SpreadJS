import type { Record_ } from './sparkline-draw-options.ts';
import {
  boolean,
  number,
  optional,
  schemeColors,
} from './sparkline-draw-options.ts';
import { areaOf, ratio, box, line } from './sparkline-draw-geometry.ts';
export function drawBullet(
  ctx: CanvasRenderingContext2D,
  value: Record_,
  area: { x: number; y: number; w: number; h: number },
): void {
  const vertical = boolean(value.vertical);
  const measure = number(value.measure),
    target = number(value.target),
    maxi = number(value.maxi, 1);
  const good = optional(value.good),
    bad = optional(value.bad),
    forecast = optional(value.forecast);
  const barSize = optional(value.barSize) ?? 0.6;
  const frame = areaOf(area.x, area.y, area.w, area.h, 1);
  const length = vertical ? frame.w : frame.h;
  const thickness = (vertical ? frame.h : frame.w) * barSize;
  const cross = vertical
    ? frame.y + (frame.h - thickness) / 2
    : frame.x + (frame.w - thickness) / 2;
  const colors = schemeColors(value.colorScheme);
  const badColor = value.badColor
    ? String(value.badColor)
    : (colors[0] ?? '#e69138');
  const goodColor = value.goodColor
    ? String(value.goodColor)
    : (colors[1] ?? '#ffd966');
  const extraColor = colors[2] ?? '#a4c2f4';
  const measureColor = value.measureColor
    ? String(value.measureColor)
    : '#000000';
  const targetColor = value.targetColor ? String(value.targetColor) : '#000000';
  const maxiColor = value.maxiColor ? String(value.maxiColor) : '#d9d9d9';
  const capMaxi = boolean(value.allowMeasureOverMaxi)
    ? Math.max(maxi, measure)
    : maxi;
  const at = (amount: number) =>
    (vertical ? frame.x : frame.y) +
    ratio(Math.max(0, Math.min(amount, capMaxi)), 0, capMaxi || 1) * length;
  if (vertical) {
    box(ctx, at(0), cross, at(capMaxi) - at(0), thickness, maxiColor);
    if (bad !== undefined)
      box(ctx, at(0), cross, at(bad) - at(0), thickness, badColor);
    if (good !== undefined)
      box(
        ctx,
        at(bad ?? 0),
        cross,
        at(good) - at(bad ?? 0),
        thickness,
        goodColor,
      );
    if (colors.length > 2)
      box(
        ctx,
        at(good ?? bad ?? 0),
        cross,
        at(capMaxi) - at(good ?? bad ?? 0),
        thickness,
        extraColor,
      );
    box(
      ctx,
      at(0),
      cross + thickness * 0.25,
      at(measure) - at(0),
      thickness * 0.5,
      measureColor,
    );
    if (forecast !== undefined)
      box(
        ctx,
        at(0),
        cross + thickness * 0.38,
        at(forecast) - at(0),
        thickness * 0.24,
        'transparent',
      );
    line(
      ctx,
      at(target),
      cross - 2,
      at(target),
      cross + thickness + 2,
      targetColor,
      2,
    );
    const tick = optional(value.tickUnit);
    if (tick !== undefined && tick > 0)
      for (let step = 0; step <= capMaxi; step += tick)
        line(
          ctx,
          at(step),
          cross - 1,
          at(step),
          cross + thickness + 1,
          '#b7b7b7',
          1,
        );
  } else {
    box(ctx, cross, at(capMaxi), thickness, at(0) - at(capMaxi), maxiColor);
    if (bad !== undefined)
      box(ctx, cross, at(bad), thickness, at(0) - at(bad), badColor);
    if (good !== undefined)
      box(ctx, cross, at(good), thickness, at(bad ?? 0) - at(good), goodColor);
    if (colors.length > 2)
      box(
        ctx,
        cross,
        at(capMaxi),
        thickness,
        at(good ?? bad ?? 0) - at(capMaxi),
        extraColor,
      );
    box(ctx, cross, at(measure), thickness, at(0) - at(measure), measureColor);
    line(
      ctx,
      cross - 2,
      at(target),
      cross + thickness + 2,
      at(target),
      targetColor,
      2,
    );
    const tick = optional(value.tickUnit);
    if (tick !== undefined && tick > 0)
      for (let step = 0; step <= capMaxi; step += tick)
        line(
          ctx,
          cross - 1,
          at(step),
          cross + thickness + 1,
          at(step),
          '#b7b7b7',
          1,
        );
  }
}
