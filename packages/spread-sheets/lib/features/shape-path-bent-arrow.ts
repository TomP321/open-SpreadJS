import type { GeomCtx } from './shape-geometry-types.ts';

/** Bent Arrow: a uniform band that rises on the left, turns through a rounded elbow and
 *  ends in a barbed head at the right edge (the trial's bentArrow, not a 45° cut). */
export function bentBand(g: GeomCtx): void {
  const { ctx, x, y, w, h } = g;
  const P = (fx: number, fy: number): [number, number] => [
    x + fx * w,
    y + fy * h,
  ];
  const q = (fx: number, fy: number, gx: number, gy: number): void => {
    const a = P(fx, fy),
      b = P(gx, gy);
    ctx.quadraticCurveTo(a[0], a[1], b[0], b[1]);
  };
  ctx.moveTo(...P(0, 1));
  ctx.lineTo(...P(0, 0.36));
  q(0, 0.02, 0.46, 0.02);
  ctx.lineTo(...P(0.6, 0.02));
  ctx.lineTo(...P(0.6, 0));
  ctx.lineTo(...P(1, 0.36));
  ctx.lineTo(...P(0.6, 0.72));
  ctx.lineTo(...P(0.6, 0.5));
  ctx.lineTo(...P(0.46, 0.5));
  q(0.28, 0.5, 0.28, 0.68);
  ctx.lineTo(...P(0.28, 1));
  ctx.closePath();
}

/** U-Turn Arrow: up the left leg, half a turn over the top, down the right leg into a head. */
export function uTurnBand(g: GeomCtx): void {
  const { ctx, x, y, w, h } = g;
  const cx = x + w / 2,
    cy = y + h * 0.44,
    R = 0.44 * w,
    r = 0.18 * w,
    foot = y + h;
  ctx.moveTo(cx - R, foot);
  ctx.lineTo(cx - R, cy);
  ctx.arc(cx, cy, R, Math.PI, 2 * Math.PI);
  ctx.lineTo(cx + R + 0.06 * w, cy + 0.3 * R);
  ctx.lineTo(cx + 0.3 * w, foot);
  ctx.lineTo(cx + r - 0.06 * w, cy + 0.3 * R);
  ctx.lineTo(cx + r, cy);
  ctx.arc(cx, cy, r, 0, Math.PI, true);
  ctx.lineTo(cx - r, foot);
  ctx.closePath();
}
