import type { Palette } from './glyph-palette.ts';

export function paintTriangle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  direction: 'up' | 'down' | 'flat',
  palette: Palette,
): void {
  const half = size / 2;
  ctx.save();
  ctx.beginPath();
  if (direction === 'flat') {
    ctx.roundRect(
      cx - half * 0.82,
      cy - half * 0.18,
      size * 0.82,
      size * 0.36,
      size * 0.05,
    );
  } else if (direction === 'down') {
    ctx.moveTo(cx - half * 0.82, cy - half * 0.55);
    ctx.lineTo(cx + half * 0.82, cy - half * 0.55);
    ctx.lineTo(cx, cy + half * 0.72);
  } else {
    ctx.moveTo(cx, cy - half * 0.72);
    ctx.lineTo(cx + half * 0.82, cy + half * 0.55);
    ctx.lineTo(cx - half * 0.82, cy + half * 0.55);
  }
  ctx.closePath();
  const gradient = ctx.createLinearGradient(cx, cy - half, cx, cy + half);
  gradient.addColorStop(0, palette.light);
  gradient.addColorStop(1, palette.fill);
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.strokeStyle = palette.dark;
  ctx.lineWidth = Math.max(0.75, size / 24);
  ctx.stroke();
  ctx.restore();
}
