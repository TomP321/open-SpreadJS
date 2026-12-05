import type { GeomCtx } from './shape-geometry-types.ts';

/** Left Circular Arrow: a wide arch band ("∩") whose LEFT leg ends in a barbed head pointing
 *  down and whose right leg is a plain tail - the trial's leftCircularArrow fills its box. */
export function leftCircularArrow(g: GeomCtx): void {
  const { ctx, x, y, w, h } = g;
  const cx = x + w / 2,
    cy = y + h / 2;
  const xLo = -w * 0.44,
    xRo = w * 0.44,
    xRi = w * 0.2,
    xLi = -w * 0.2;
  const bot = h * 0.5,
    headBot = bot - h * 0.2,
    barbY = bot - h * 0.13;
  ctx.moveTo(cx + xRo, cy + bot);
  ctx.lineTo(cx + xRo, cy);
  ctx.ellipse(cx, cy, -xLo, h * 0.48, 0, 0, Math.PI, true);
  ctx.lineTo(cx + xLo, cy + headBot);
  ctx.lineTo(cx + xLo - w * 0.13, cy + barbY);
  ctx.lineTo(cx + (xLo + xLi) / 2, cy + bot);
  ctx.lineTo(cx + xLi + w * 0.13, cy + barbY);
  ctx.lineTo(cx + xLi, cy + headBot);
  ctx.lineTo(cx + xLi, cy);
  ctx.ellipse(
    cx,
    cy,
    xRi,
    Math.max(w * 0.1, h * 0.48 - w * 0.24),
    0,
    Math.PI,
    2 * Math.PI,
  );
  ctx.lineTo(cx + xRi, cy + bot);
  ctx.closePath();
}

/** Left-Right Circular Arrow: the same arch with a barbed head on BOTH legs (trial 60x34). */
export function curvedArrow(g: GeomCtx, kind: string): void {
  const { ctx, x, y, w, h } = g;
  if (kind !== 'leftright') {
    const r = Math.min(w, h) * 0.42;
    const cx = x + w / 2,
      cy = y + h / 2;
    let from: number;
    let to: number;
    if (kind === 'left') {
      from = 0.6;
      to = 2.4;
    } else if (kind === 'single') {
      from = 0.15;
      to = 1.8;
    } else {
      from = 0.75;
      to = 2.25;
    }
    ctx.arc(
      cx,
      cy,
      r,
      from * Math.PI,
      to * Math.PI,
      kind === 'left' || kind === 'single',
    );
    const endA = to * Math.PI;
    const ex = cx + r * Math.cos(endA),
      ey = cy + r * Math.sin(endA);
    ctx.moveTo(ex, ey);
    ctx.lineTo(
      ex + r * 0.2 * Math.cos(endA + 1.9),
      ey + r * 0.2 * Math.sin(endA + 1.9),
    );
    ctx.moveTo(ex, ey);
    ctx.lineTo(
      ex + r * 0.2 * Math.cos(endA - 0.4),
      ey + r * 0.2 * Math.sin(endA - 0.4),
    );
    return;
  }
  const cx = x + w / 2,
    cy = y + h / 2;
  const xLo = -w * 0.42,
    xRo = w * 0.42,
    xRi = w * 0.19,
    xLi = -w * 0.19;
  const bot = h * 0.5,
    headBot = bot - h * 0.18,
    barbY = bot - h * 0.1;
  ctx.moveTo(cx + (xRo + xRi) / 2, cy + bot);
  ctx.lineTo(cx + xRo + w * 0.13, cy + barbY);
  ctx.lineTo(cx + xRo, cy + headBot);
  ctx.lineTo(cx + xRo, cy);
  ctx.ellipse(cx, cy, -xLo, h * 0.44, 0, 0, Math.PI, true);
  ctx.lineTo(cx + xLo, cy + headBot);
  ctx.lineTo(cx + xLo - w * 0.13, cy + barbY);
  ctx.lineTo(cx + (xLo + xLi) / 2, cy + bot);
  ctx.lineTo(cx + xLi + w * 0.13, cy + barbY);
  ctx.lineTo(cx + xLi, cy + headBot);
  ctx.lineTo(cx + xLi, cy);
  ctx.ellipse(
    cx,
    cy,
    xRi,
    Math.max(w * 0.1, h * 0.44 - w * 0.22),
    0,
    Math.PI,
    2 * Math.PI,
  );
  ctx.lineTo(cx + xRi, cy + headBot);
  ctx.lineTo(cx + xRi - w * 0.13, cy + barbY);
  ctx.closePath();
}
