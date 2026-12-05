/** Trial slanted tab separator: 1px `#92a5c7` line, "/" direction (top at end+6, bottom at end-6). */
export function separator(
  ctx: CanvasRenderingContext2D,
  end: number,
  width: number,
): void {
  if (end > width - 8) return;
  ctx.strokeStyle = '#92a5c7';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(end + 6.5, 0);
  ctx.lineTo(end - 5.5, 17);
  ctx.stroke();
}
