import type { Record_ } from './sparkline-draw-options.ts';
import {
  flat,
  optional,
  DEFAULT_SERIES,
  number,
  boolean,
} from './sparkline-draw-options.ts';
import { ratio, box, line } from './sparkline-draw-geometry.ts';
import { resolveColor } from '../colors.ts';
export function drawScatter(
  ctx: CanvasRenderingContext2D,
  value: Record_,
  area: { x: number; y: number; w: number; h: number },
): void {
  const xs = flat(value.points1),
    ys = flat(value.points2);
  if (!xs.length) return;
  const all = [...xs, ...ys].filter((n): n is number => n !== null);
  const second = ys.filter((n): n is number => n !== null);
  const minX = optional(value.minX) ?? Math.min(...all);
  const maxX = optional(value.maxX) ?? Math.max(...all);
  const minY =
    optional(value.minY) ?? Math.min(...(second.length ? second : all));
  const maxY =
    optional(value.maxY) ?? Math.max(...(second.length ? second : all));
  const color1 = value.color1 ? String(value.color1) : DEFAULT_SERIES;
  const color2 = value.color2 ? String(value.color2) : '#ed7d31';
  const px = (n: number) =>
    area.x + ratio(n, minX, maxX === minX ? minX + 1 : maxX) * area.w;
  const py = (n: number) =>
    area.y + area.h - ratio(n, minY, maxY === minY ? minY + 1 : maxY) * area.h;
  if (
    value.xMinZone !== null &&
    value.xMinZone !== undefined &&
    value.xMaxZone !== null &&
    value.xMaxZone !== undefined
  ) {
    ctx.save();
    ctx.globalAlpha = 0.15;
    const from = px(number(value.xMinZone)),
      to = px(number(value.xMaxZone));
    box(ctx, from, area.y, to - from, area.h, color1);
    ctx.restore();
  }
  if (
    value.yMinZone !== null &&
    value.yMinZone !== undefined &&
    value.yMaxZone !== null &&
    value.yMaxZone !== undefined
  ) {
    ctx.save();
    ctx.globalAlpha = 0.15;
    const from = py(number(value.yMaxZone)),
      to = py(number(value.yMinZone));
    box(ctx, area.x, from, area.w, to - from, color2);
    ctx.restore();
  }
  // The trial plots markers; a connecting polyline appears only when `drawLines` is on.
  const drawLines = boolean(value.drawLines);
  const drawSymbol = boolean(value.drawSymbol, !drawLines);
  if (drawLines) {
    [xs, ys].forEach((series, index) => {
      if (!series.length) return;
      ctx.strokeStyle = resolveColor(index === 0 ? color1 : color2);
      ctx.lineWidth = 1;
      if (value.dash) ctx.setLineDash([3, 2]);
      ctx.beginPath();
      let started = false;
      series.forEach((n, position) => {
        if (n === null) return;
        const x = ys.length ? px(xs[position] ?? n) : px(n);
        const y = ys.length && index === 0 ? py(ys[position] ?? n) : py(n);
        if (!started) {
          ctx.moveTo(x, y);
          started = true;
        } else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.setLineDash([]);
    });
  }
  if (drawSymbol) {
    for (let i = 0; i < xs.length; i++) {
      const x = xs[i];
      if (x === null) continue;
      const y = ys.length ? (ys[i] ?? x) : x;
      ctx.fillStyle = resolveColor(
        i === 0 || xs.length === 1 ? color1 : color2,
      );
      ctx.beginPath();
      ctx.arc(px(x), py(y), 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (value.hLine !== null && value.hLine !== undefined)
    line(
      ctx,
      area.x,
      py(number(value.hLine)),
      area.x + area.w,
      py(number(value.hLine)),
      '#a6a6a6',
    );
  if (value.vLine !== null && value.vLine !== undefined)
    line(
      ctx,
      px(number(value.vLine)),
      area.y,
      px(number(value.vLine)),
      area.y + area.h,
      '#a6a6a6',
    );
}
