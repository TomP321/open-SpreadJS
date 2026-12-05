import type { GeomCtx } from './shape-geometry-types.ts';

/**
 * Curved block arrows: a quarter-band that curves around a corner and ends in a head
 * pointing along the tangent it travels with (curvedRight/Left/Up/Down).
 */
export function curvedArrowBand(g: GeomCtx, kind: number): void {
  // Curved block arrows (curvedRight/Left/Up/Down) - trial measure: a U band ("∩"): two
  // parallel legs, a half-elliptic arch across the top, the right leg ending in a barbed
  // head pointing away from the arch. kind 1 mirrors it, kinds 2/3 rotate it 90° (so the
  // band fills the box's own axes: 12.7x20 for left/right, 20x12.7 for up/down).
  const { ctx, x, y, w, h } = g;
  const rot = kind === 2 || kind === 3;
  const W = rot ? h : w,
    H = rot ? w : h;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  if (rot) ctx.rotate(Math.PI / 2);
  if (kind === 1 || kind === 3) ctx.scale(-1, 1);
  const xLo = -W * 0.42,
    xRo = W * 0.42,
    xRi = W * 0.18,
    xLi = -W * 0.18;
  const bot = H * 0.5,
    legTop = 0,
    archTop = -H * 0.48;
  const ryi = Math.max(W * 0.1, -archTop - W * 0.24);
  const headBot = bot - H * 0.2,
    barbY = bot - H * 0.13;
  ctx.moveTo(xLo, bot);
  ctx.lineTo(xLo, legTop);
  ctx.ellipse(0, legTop, -xLo, -archTop, 0, Math.PI, 0, false);
  ctx.lineTo(xRo, headBot);
  ctx.lineTo(xRo + W * 0.13, barbY);
  ctx.lineTo((xRo + xRi) / 2, bot);
  ctx.lineTo(xRi - W * 0.13, barbY);
  ctx.lineTo(xRi, headBot);
  ctx.lineTo(xRi, legTop);
  ctx.ellipse(0, legTop, xRi, ryi, 0, 0, Math.PI, true);
  ctx.lineTo(xLi, bot);
  ctx.closePath();
  ctx.restore();
}
