/**
 * Filled arrow head for the connector presets. The head sits on the connector's
 * end point and points along the tangent the connector leaves that point with, so the
 * straight / elbow / curved variants each read differently (and the start head points
 * back along the connector instead).
 */
export function arrowHead(
  ctx: CanvasRenderingContext2D,
  prst: string,
  x: number,
  y: number,
  w: number,
  h: number,
  end: string,
): void {
  const elbow = /Elbow|bentConnector/.test(prst);
  const curved = /Curved|curvedConnector/.test(prst);
  const tip = end === 'end' ? [x + w, y + h] : [x, y];
  let direction: [number, number];
  if (end === 'end')
    direction = elbow || curved ? [0, 1] : [Math.SQRT1_2, Math.SQRT1_2];
  else direction = elbow || curved ? [-1, 0] : [-Math.SQRT1_2, -Math.SQRT1_2];
  const size = Math.max(2.5, Math.min(Math.min(w, h) * 0.24, 4));
  const [dx, dy] = direction;
  const [nx, ny] = [-dy, dx];
  ctx.beginPath();
  ctx.moveTo(tip[0], tip[1]);
  ctx.lineTo(
    tip[0] - dx * size + nx * size * 0.45,
    tip[1] - dy * size + ny * size * 0.45,
  );
  ctx.lineTo(
    tip[0] - dx * size - nx * size * 0.45,
    tip[1] - dy * size - ny * size * 0.45,
  );
  ctx.closePath();
  ctx.fillStyle = ctx.strokeStyle;
  ctx.fill();
}
