import { canvasColor as resolveColor } from '../colors.ts';

function drawCheckMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
): void {
  ctx.save();
  ctx.strokeStyle = resolveColor(color);
  ctx.lineWidth = Math.max(2, size / 7);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + size * 0.2, y + size * 0.52);
  ctx.lineTo(x + size * 0.42, y + size * 0.75);
  ctx.lineTo(x + size * 0.8, y + size * 0.25);
  ctx.stroke();
  ctx.restore();
}
function drawMixedMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  _color: string,
): void {
  ctx.fillStyle = '#008000';
  ctx.fillRect(x + size * 0.3, y + size * 0.3, size * 0.4, size * 0.4);
}

export function drawCheckBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  state: boolean | null,
  backColor: string,
  borderColor: string,
): void {
  ctx.save();
  ctx.fillStyle = backColor;
  ctx.fillRect(x, y, size, size);
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);
  if (state === true) drawCheckMark(ctx, x, y, size, borderColor);
  else if (state === null) drawMixedMark(ctx, x, y, size, borderColor);
  ctx.restore();
}

export function drawModernCheckBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  state: boolean | null,
  backColor: string,
  markColor: string,
): void {
  ctx.save();
  ctx.beginPath();
  const r = Math.min(2, size / 4);
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + size, y, x + size, y + size, r);
  ctx.arcTo(x + size, y + size, x, y + size, r);
  ctx.arcTo(x, y + size, x, y, r);
  ctx.arcTo(x, y, x + size, y, r);
  ctx.closePath();
  ctx.fillStyle = backColor;
  ctx.fill();
  if (state !== false) {
    ctx.strokeStyle = markColor;
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (state === null) {
      ctx.moveTo(x + size * 0.25, y + size / 2);
      ctx.lineTo(x + size * 0.75, y + size / 2);
    } else {
      ctx.moveTo(x + size * 0.2, y + size * 0.52);
      ctx.lineTo(x + size * 0.42, y + size * 0.75);
      ctx.lineTo(x + size * 0.8, y + size * 0.28);
    }
    ctx.stroke();
  }
  ctx.restore();
}
