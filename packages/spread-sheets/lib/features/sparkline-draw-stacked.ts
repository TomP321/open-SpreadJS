import type { Record_ } from './sparkline-draw-options.ts';
import {
  flat,
  boolean,
  schemeColors,
  optional,
} from './sparkline-draw-options.ts';
import { areaOf, box, line } from './sparkline-draw-geometry.ts';
export function drawStacked(
  ctx: CanvasRenderingContext2D,
  value: Record_,
  area: { x: number; y: number; w: number; h: number },
): void {
  const values = flat(value.points).filter((n): n is number => n !== null);
  if (!values.length) return;
  // The trial lays the stacked band across the cell width; `vertical: true`
  // stacks it bottom-to-top instead.
  const vertical = boolean(value.vertical);
  const frame = areaOf(area.x, area.y, area.w, area.h);
  const colors = schemeColors(value.colorRange);
  const max =
    optional(value.maximum) ??
    Math.max(
      1,
      values.reduce((sum, n) => sum + Math.abs(n), 0),
    );
  const thickness = Math.max(4, (vertical ? frame.w : frame.h) * 0.45);
  const cross = vertical
    ? frame.x + (frame.w - thickness) / 2
    : frame.y + (frame.h - thickness) / 2;
  const base = vertical ? frame.y + frame.h : frame.x;
  let cursor = 0;
  values.forEach((item, index) => {
    const color =
      colors[index % Math.max(1, colors.length)] ||
      ['#787878', '#969696', '#b4b4b4', '#d2d2d2', '#5a5a5a'][index % 5];
    const size = (Math.abs(item) / max) * (vertical ? frame.h : frame.w);
    if (vertical) box(ctx, cross, base - cursor - size, thickness, size, color);
    else box(ctx, base + cursor, cross, size, thickness, color);
    cursor += size;
  });
  const highlight = optional(value.highlightPosition) ?? -1;
  if (highlight >= 0 && highlight < values.length) {
    const marker = value.color ? String(value.color) : '#c00000';
    let position = 0;
    for (let index = 0; index <= highlight; index++)
      position +=
        (Math.abs(values[index]!) / max) * (vertical ? frame.h : frame.w);
    if (vertical)
      line(
        ctx,
        cross - 2,
        base - position,
        cross + thickness + 2,
        base - position,
        marker,
        1,
      );
    else
      line(
        ctx,
        base + position,
        cross - 2,
        base + position,
        cross + thickness + 2,
        marker,
        1,
      );
  }
  const targets = [
    value.targetRed,
    value.targetGreen,
    value.targetBlue,
    value.targetYellow,
  ];
  const targetColors = ['#c00000', '#00b050', '#4472c4', '#ffc000'];
  targets.forEach((target, index) => {
    const amount = optional(target);
    if (amount === undefined) return;
    const position = (amount / max) * (vertical ? frame.h : frame.w);
    if (vertical)
      line(
        ctx,
        cross - 3,
        base - position,
        cross + thickness + 3,
        base - position,
        targetColors[index]!,
        1,
      );
    else
      line(
        ctx,
        base + position,
        cross - 3,
        base + position,
        cross + thickness + 3,
        targetColors[index]!,
        1,
      );
  });
}
