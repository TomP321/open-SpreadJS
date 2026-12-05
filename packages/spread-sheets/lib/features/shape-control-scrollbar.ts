export function paintControlScrollBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.fillStyle = '#e0e0e0';
  ctx.fillRect(x + h, y + 1, w - 2 * h, h - 2);
  ctx.fillStyle = '#f5f5f5';
  ctx.fillRect(x + 1, y + 1, h - 2, h - 2);
  ctx.fillRect(x + w - h, y + 1, h - 2, h - 2);
  ctx.fillStyle = '#9e9e9e';
  ctx.beginPath();
  ctx.moveTo(x + h / 2 + 3, y + h / 2);
  ctx.lineTo(x + h / 2 - 3, y + h / 2 - 3);
  ctx.lineTo(x + h / 2 - 3, y + h / 2 + 3);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + w - h / 2 - 3, y + h / 2);
  ctx.lineTo(x + w - h / 2 + 3, y + h / 2 - 3);
  ctx.lineTo(x + w - h / 2 + 3, y + h / 2 + 3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c8c8c8';
  ctx.fillRect(
    x + h + (w - 2 * h) * 0.45,
    y + 1,
    Math.max(8, (w - 2 * h) * 0.2),
    h - 2,
  );
}
