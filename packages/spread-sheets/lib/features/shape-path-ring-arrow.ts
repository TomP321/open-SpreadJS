import type { GeomCtx } from './shape-geometry-types.ts';

/** The barbed end of an arc/strip band: two flared barbs set back from the band end and the
 *  tip pushed out along the travel direction. Shared by the curved and circular arrows. */
function bandHead(
  ctx: CanvasRenderingContext2D,
  mx: number,
  my: number,
  dx: number,
  dy: number,
  halfBase: number,
  len: number,
  back: number,
): void {
  const px = -dy,
    py = dx;
  ctx.lineTo(mx - dx * back + px * halfBase, my - dy * back + py * halfBase);
  ctx.lineTo(mx + dx * len, my + dy * len);
  ctx.lineTo(mx - dx * back - px * halfBase, my - dy * back - py * halfBase);
}

/** Circular Arrow: a ring band with one gap; the gap ends flare into a head. The trial's
 *  ring fills its adv box, so the ring is an ellipse in the box's own axes (TASK 60 item 3). */
export function ringArrow(g: GeomCtx): void {
  const { ctx, x, y, w, h } = g;
  const cx = x + w / 2,
    cy = y + h / 2;
  const rx = w * 0.47,
    ry = h * 0.48,
    rxi = w * 0.22,
    ryi = h * 0.22;
  const a0 = 0.15 * Math.PI,
    a1 = 2.05 * Math.PI;
  ctx.moveTo(cx + rx * Math.cos(a0), cy + ry * Math.sin(a0));
  ctx.ellipse(cx, cy, rx, ry, 0, a0, a1);
  bandHead(
    ctx,
    cx + ((rx + rxi) / 2) * Math.cos(a1),
    cy + ((ry + ryi) / 2) * Math.sin(a1),
    -Math.sin(a1),
    Math.cos(a1),
    (rx - rxi) * 0.85,
    0.3 * Math.min(w, h),
    0.08 * Math.min(w, h),
  );
  ctx.ellipse(cx, cy, rxi, ryi, 0, a1, a0, true);
  ctx.closePath();
}
