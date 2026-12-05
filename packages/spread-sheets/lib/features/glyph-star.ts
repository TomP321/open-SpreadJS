import { YELLOW } from './glyph-palette.ts';

function starPath(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outer: number,
  inner: number,
): void {
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

export function paintStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  index: number,
): void {
  const outer = size * 0.47;
  const inner = size * 0.21;
  ctx.save();
  ctx.beginPath();
  starPath(ctx, cx, cy, outer, inner);
  if (index === 2) {
    ctx.fillStyle = YELLOW.fill;
    ctx.fill();
    ctx.strokeStyle = YELLOW.dark;
  } else if (index === 1) {
    ctx.save();
    ctx.clip();
    ctx.fillStyle = YELLOW.fill;
    ctx.fillRect(cx - outer, cy - outer, outer, outer * 2);
    ctx.restore();
    ctx.strokeStyle = '#666666';
  } else {
    ctx.strokeStyle = '#666666';
  }
  ctx.lineWidth = Math.max(1.1, size / 22);
  ctx.stroke();
  ctx.restore();
}
