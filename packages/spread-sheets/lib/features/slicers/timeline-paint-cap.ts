import { BAND_TOP, BAND_HEIGHT } from './timeline-geometry.ts';

export function edgeCap(
  ctx: CanvasRenderingContext2D,
  x: number,
  side: 'left' | 'right',
): void {
  const w = 5;
  const cx = side === 'left' ? x : x - w;
  ctx.fillStyle = '#2f6cb5';
  ctx.fillRect(cx, BAND_TOP + 0.5, w, BAND_HEIGHT - 1);
  ctx.fillStyle = '#ffffff';
  const cy = BAND_TOP + BAND_HEIGHT / 2;
  ctx.beginPath();
  if (side === 'left') {
    ctx.moveTo(cx + 3.4, cy - 2.6);
    ctx.lineTo(cx + 1.4, cy);
    ctx.lineTo(cx + 3.4, cy + 2.6);
  } else {
    ctx.moveTo(cx + 1.6, cy - 2.6);
    ctx.lineTo(cx + 3.6, cy);
    ctx.lineTo(cx + 1.6, cy + 2.6);
  }
  ctx.closePath();
  ctx.fill();
}
