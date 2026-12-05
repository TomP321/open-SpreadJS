import type { Palette } from './glyph-palette.ts';
import { paintCircle } from './glyph-light.ts';

export function symbolPath(
  ctx: CanvasRenderingContext2D,
  kind: 'cross' | 'bang' | 'check',
  cx: number,
  cy: number,
  size: number,
): void {
  ctx.beginPath();
  if (kind === 'cross') {
    ctx.moveTo(cx - size * 0.2, cy - size * 0.2);
    ctx.lineTo(cx + size * 0.2, cy + size * 0.2);
    ctx.moveTo(cx + size * 0.2, cy - size * 0.2);
    ctx.lineTo(cx - size * 0.2, cy + size * 0.2);
  } else if (kind === 'bang') {
    ctx.moveTo(cx, cy - size * 0.24);
    ctx.lineTo(cx, cy + size * 0.06);
  } else {
    ctx.moveTo(cx - size * 0.22, cy);
    ctx.lineTo(cx - size * 0.02, cy + size * 0.18);
    ctx.lineTo(cx + size * 0.24, cy - size * 0.18);
  }
}

export function paintSymbol(
  ctx: CanvasRenderingContext2D,
  kind: 'cross' | 'bang' | 'check',
  cx: number,
  cy: number,
  size: number,
  color: string,
  shadow: string,
): void {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = shadow;
  ctx.lineWidth = Math.max(1.2, size * 0.21);
  symbolPath(ctx, kind, cx, cy, size);
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(0.8, size * 0.13);
  symbolPath(ctx, kind, cx, cy, size);
  ctx.stroke();
  if (kind === 'bang') {
    ctx.fillStyle = shadow;
    ctx.beginPath();
    ctx.arc(cx, cy + size * 0.21, size * 0.062, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy + size * 0.21, size * 0.042, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function paintSymbolCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  kind: 'cross' | 'bang' | 'check',
  palette: Palette,
): void {
  paintCircle(ctx, cx, cy, size * 0.43, palette);
  paintSymbol(ctx, kind, cx, cy, size, '#ffffff', 'rgba(0,0,0,0.28)');
}
