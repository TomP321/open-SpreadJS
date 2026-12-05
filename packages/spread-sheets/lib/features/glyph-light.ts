import type { Palette } from './glyph-palette.ts';

export function paintCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  palette: Palette,
  stroke = palette.dark,
): void {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = palette.fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = Math.max(0.8, radius / 6.5);
  ctx.stroke();
  ctx.restore();
}

export function paintRimmedLight(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  palette: Palette,
): void {
  const half = size / 2;
  const side = size * 0.88;
  ctx.save();
  ctx.fillStyle = '#444444';
  ctx.fillRect(cx - side / 2, cy - side / 2, side, side);
  paintCircle(ctx, cx, cy, half * 0.61, palette);
  ctx.restore();
}

export function paintDiamond(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  palette: Palette,
): void {
  const half = size / 2;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx, cy - half * 0.9);
  ctx.lineTo(cx + half * 0.9, cy);
  ctx.lineTo(cx, cy + half * 0.9);
  ctx.lineTo(cx - half * 0.9, cy);
  ctx.closePath();
  const gradient = ctx.createLinearGradient(
    cx - half,
    cy - half,
    cx + half,
    cy + half,
  );
  gradient.addColorStop(0, palette.light);
  gradient.addColorStop(1, palette.fill);
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.strokeStyle = palette.dark;
  ctx.lineWidth = Math.max(0.75, size / 24);
  ctx.stroke();
  ctx.restore();
}
