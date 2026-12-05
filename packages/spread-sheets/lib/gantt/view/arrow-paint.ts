import type { Head, Point } from './arrow-route.ts';

/** Half the trial's line width is sub-pixel; strokes use raw (non-snapped) coordinates. */

/** Arrow-head sizes at 30px rows (trial-ink measurements). */
const HEAD_V_HALF = 4; // FS heads: 8px wide base
const HEAD_V_LEN = 4.5; // FS heads: ~4px long
const HEAD_H_HALF = 3.75; // horizontal heads: ~7-8px tall base
const HEAD_H_LEN = 4.5; // horizontal heads: ~4px long

/** Fills the triangular arrow head at the connector's end point. */
function fillArrowHead(
  ctx: CanvasRenderingContext2D,
  head: Head,
  scale: number,
  color: string,
): void {
  const halfWidth =
    head.dir === 'left' || head.dir === 'right'
      ? HEAD_H_HALF * scale
      : HEAD_V_HALF * scale;
  const length =
    head.dir === 'left' || head.dir === 'right'
      ? HEAD_H_LEN * scale
      : HEAD_V_LEN * scale;
  ctx.fillStyle = color;
  ctx.beginPath();
  switch (head.dir) {
    case 'down':
      ctx.moveTo(head.x - halfWidth, head.y - length);
      ctx.lineTo(head.x + halfWidth, head.y - length);
      ctx.lineTo(head.x, head.y);
      break;
    case 'up':
      ctx.moveTo(head.x - halfWidth, head.y + length);
      ctx.lineTo(head.x + halfWidth, head.y + length);
      ctx.lineTo(head.x, head.y);
      break;
    case 'right':
      ctx.moveTo(head.x, head.y);
      ctx.lineTo(head.x - length, head.y - halfWidth);
      ctx.lineTo(head.x - length, head.y + halfWidth);
      break;
    default:
      ctx.moveTo(head.x, head.y);
      ctx.lineTo(head.x + length, head.y - halfWidth);
      ctx.lineTo(head.x + length, head.y + halfWidth);
  }
  ctx.closePath();
  ctx.fill();
}

/** Paints one connector polyline (1px, with the trial's half-pixel anti-aliasing) and its head. */
export function drawArrowPath(
  ctx: CanvasRenderingContext2D,
  points: Point[],
  head: Head,
  scale: number,
  color: string,
): void {
  if (points.length < 2) return;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.lineJoin = 'miter';
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length - 1; i++)
    ctx.lineTo(points[i].x, points[i].y);
  const last = points[points.length - 1];
  ctx.lineTo(last.x, last.y);
  ctx.stroke();
  fillArrowHead(ctx, head, scale, color);
  ctx.restore();
}
