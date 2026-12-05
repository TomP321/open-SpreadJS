export function drawFilterScrollbar(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  rows: number,
  list: [string, unknown][],
  offset: number,
): void {
  // Trial: a #f6f6f6 22px gutter at the list's right edge holding a 15px white
  // scrollbar box (#ababab 1px frame): arrow button rows at both ends with a
  // solid #777 triangle, a framed thumb, and #eaeaea track between thumb and buttons.
  const sx = width - 22,
    cx = sx + 11.5,
    buttonH = 15,
    trackH = height - buttonH * 2;
  const thumbH = Math.max(16, Math.round((trackH * rows) / list.length));
  const thumbY =
    buttonH +
    Math.round(((trackH - thumbH) * offset) / Math.max(1, list.length - rows));
  ctx.fillStyle = '#f6f6f6';
  ctx.fillRect(sx, 0, 22, height);
  ctx.fillStyle = '#ababab';
  ctx.fillRect(sx, 0, 1, height);
  ctx.fillStyle = '#eaeaea';
  ctx.fillRect(sx + 4, buttonH, 18, trackH);
  const frame = (top: number, bottom: number, thumbTopEdge: number) => {
    ctx.fillStyle = 'white';
    ctx.fillRect(sx + 5, top + 1, 13, bottom - top - 1);
    ctx.fillStyle = '#ababab';
    ctx.fillRect(sx + 4, top, 15, thumbTopEdge);
    ctx.fillRect(sx + 4, bottom - 1, 15, 1);
    ctx.fillRect(sx + 4, top, 1, bottom - top);
    ctx.fillRect(sx + 18, top, 1, bottom - top);
  };
  frame(0, buttonH, 1);
  frame(height - buttonH, height, 1);
  frame(thumbY, thumbY + thumbH, 1);
  ctx.fillStyle = '#777777';
  ctx.beginPath();
  ctx.moveTo(cx, 4.5);
  ctx.lineTo(cx + 4.75, 8.6);
  ctx.lineTo(cx - 4.75, 8.6);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx, height - 5.4);
  ctx.lineTo(cx + 4.75, height - 9.5);
  ctx.lineTo(cx - 4.75, height - 9.5);
  ctx.closePath();
  ctx.fill();
}
