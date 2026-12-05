import type { Palette } from './glyph-palette.ts';
import { GRAY } from './glyph-palette.ts';

export function paintArrow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  rotation: number,
  palette: Palette,
): void {
  const half = size / 2;
  const top = -half * 0.85;
  const headHeight = size * 0.38;
  const headWidth = size * (palette === GRAY ? 0.85 : 0.75);
  const shaftWidth = size * 0.26;
  const bottom = half * 0.85;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.beginPath();
  ctx.moveTo(0, top);
  ctx.lineTo(headWidth / 2, top + headHeight);
  ctx.lineTo(shaftWidth / 2, top + headHeight);
  ctx.lineTo(shaftWidth / 2, bottom);
  ctx.lineTo(-shaftWidth / 2, bottom);
  ctx.lineTo(-shaftWidth / 2, top + headHeight);
  ctx.lineTo(-headWidth / 2, top + headHeight);
  ctx.closePath();
  const gradient = ctx.createLinearGradient(
    -half * 0.5,
    -half * 0.5,
    half * 0.55,
    half * 0.55,
  );
  gradient.addColorStop(0, palette.light);
  gradient.addColorStop(0.52, palette.fill);
  gradient.addColorStop(1, palette.fill);
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.strokeStyle = palette.dark;
  ctx.lineWidth = Math.max(0.75, size / 24);
  ctx.stroke();
  // A thin highlight along the leading edge gives the block arrow its bevel.
  ctx.beginPath();
  ctx.moveTo(-shaftWidth * 0.28, top + headHeight + 1);
  ctx.lineTo(-shaftWidth * 0.28, bottom - 1);
  ctx.strokeStyle = palette.light;
  ctx.lineWidth = Math.max(0.5, size / 36);
  ctx.stroke();
  ctx.restore();
}
