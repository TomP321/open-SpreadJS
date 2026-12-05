export function paintSparklineFrame(
  kind: string,
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): void {
  // Trial signature (TASK 55): every sparkline thumb sits on a hairline plot frame with an
  // L-shaped axis crossing the frame's left and bottom edges and extending past them.
  if (kind !== 'month' && kind !== 'year') {
    ctx.strokeStyle = '#9c9c9c';
    ctx.lineWidth = 1;
    ctx.strokeRect(
      Math.round(w * 0.14) + 0.5,
      Math.round(h * 0.1) + 0.5,
      Math.round(w * 0.78),
      Math.round(h * 0.76),
    );
    ctx.beginPath();
    ctx.moveTo(Math.round(w * 0.14) + 0.5, h * 0.02);
    ctx.lineTo(Math.round(w * 0.14) + 0.5, h * 0.98);
    ctx.moveTo(w * 0.04, Math.round(h * 0.86) + 0.5);
    ctx.lineTo(w * 0.97, Math.round(h * 0.86) + 0.5);
    ctx.stroke();
  }
}
