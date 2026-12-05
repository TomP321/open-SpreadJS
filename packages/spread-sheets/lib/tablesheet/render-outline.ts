export function drawOutline(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  zoom: number,
  collapsed = false,
): void {
  ctx.save();
  ctx.fillStyle = 'white';
  ctx.fillRect(x, y, 16 * zoom, 16 * zoom);
  ctx.strokeStyle = 'black';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, 15 * zoom, 15 * zoom);
  ctx.fillStyle = 'black';
  ctx.fillRect(x + 4 * zoom, y + 7 * zoom, 8 * zoom, 1);
  if (collapsed) ctx.fillRect(x + 7 * zoom, y + 4 * zoom, 1, 8 * zoom);
  ctx.restore();
}
