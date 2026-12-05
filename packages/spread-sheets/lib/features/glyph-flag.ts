import type { Palette } from './glyph-palette.ts';

export function paintFlag(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  palette: Palette,
): void {
  const half = size / 2;
  const poleX = cx - half * 0.55;
  const top = cy - half * 0.68;
  ctx.save();
  ctx.strokeStyle = '#7f7f7f';
  ctx.lineWidth = Math.max(1, size / 14);
  ctx.beginPath();
  ctx.moveTo(poleX, top);
  ctx.lineTo(poleX, cy + half * 0.72);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(poleX, top);
  ctx.lineTo(cx + half * 0.68, top + size * 0.22);
  ctx.lineTo(poleX, top + size * 0.46);
  ctx.closePath();
  const gradient = ctx.createLinearGradient(
    poleX,
    top,
    cx + half * 0.68,
    top + size * 0.46,
  );
  gradient.addColorStop(0, palette.light);
  gradient.addColorStop(1, palette.fill);
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.strokeStyle = palette.dark;
  ctx.lineWidth = Math.max(0.7, size / 26);
  ctx.stroke();
  ctx.restore();
}
