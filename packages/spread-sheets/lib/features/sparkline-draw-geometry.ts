import { resolveColor } from '../colors.ts';
/** Scales a value from [min,max] into [0,1] along the chart area. */
export function ratio(value: number, min: number, max: number): number {
  return max === min ? 0.5 : (value - min) / (max - min);
}

export function areaOf(
  x: number,
  y: number,
  w: number,
  h: number,
  inset = 2,
): { x: number; y: number; w: number; h: number } {
  return {
    x: x + inset,
    y: y + inset,
    w: Math.max(1, w - inset * 2 - 1),
    h: Math.max(1, h - inset * 2 - 1),
  };
}

export function line(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  width = 1,
): void {
  ctx.strokeStyle = resolveColor(color);
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(Math.round(x1) + 0.5, Math.round(y1) + 0.5);
  ctx.lineTo(Math.round(x2) + 0.5, Math.round(y2) + 0.5);
  ctx.stroke();
}

export function box(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
): void {
  ctx.fillStyle = resolveColor(color);
  ctx.fillRect(
    Math.round(x),
    Math.round(y),
    Math.max(1, Math.round(w)),
    Math.max(1, Math.round(h)),
  );
}

export function range(
  values: (number | null)[],
  padZero = true,
): { min: number; max: number } {
  const numeric = values.filter((n): n is number => n !== null);
  if (!numeric.length) return { min: 0, max: 1 };
  let min = Math.min(...numeric),
    max = Math.max(...numeric);
  if (padZero) {
    min = Math.min(min, 0);
    max = Math.max(max, 0);
  }
  if (min === max) {
    min -= 1;
    max += 1;
  }
  return { min, max };
}
