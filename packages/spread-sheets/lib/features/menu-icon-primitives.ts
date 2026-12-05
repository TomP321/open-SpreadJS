export type C2D = CanvasRenderingContext2D;

/** fill rect at exact device-pixel bounds */
export function fr(
  c: C2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}

/** polyline stroke */
export function ln(
  c: C2D,
  color: string | CanvasGradient,
  width: number,
  ...xy: number[]
) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(xy[0], xy[1]);
  for (let i = 2; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1]);
  c.stroke();
}

export function ring(
  c: C2D,
  color: string,
  width: number,
  x: number,
  y: number,
  r: number,
) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.stroke();
}

export function grad(
  c: C2D,
  y0: number,
  y1: number,
  top: string,
  bottom: string,
) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  return g;
}

/** closed polygon fill */
export function path(c: C2D, pts: number[], fill: string) {
  c.fillStyle = fill;
  c.beginPath();
  c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.closePath();
  c.fill();
}
