import type { GeomCtx } from './shape-geometry-types.ts';
import { ellipse, polygon } from './shape-path-primitives.ts';

export function smiley(g: GeomCtx): void {
  // Smiley face: the ring, two eye rings above the horizontal midline and a smile band that
  // stays under the eyes (a band, so the mouth reads as two strokes like the trial).
  const { ctx, x, y, w, h } = g;
  ellipse(g);
  ellipse(g, 0.35, 0.36, 0.07, 0.07);
  ellipse(g, 0.65, 0.36, 0.07, 0.07);
  ctx.moveTo(x + 0.26 * w, y + 0.58 * h);
  ctx.quadraticCurveTo(x + 0.5 * w, y + 0.9 * h, x + 0.74 * w, y + 0.58 * h);
  ctx.lineTo(x + 0.66 * w, y + 0.58 * h);
  ctx.quadraticCurveTo(x + 0.5 * w, y + 0.78 * h, x + 0.34 * w, y + 0.58 * h);
  ctx.closePath();
}

export function sun(g: GeomCtx): void {
  ellipse(g, 0.5, 0.5, 0.32, 0.32);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const pts: [number, number][] = [
      [0.5 + 0.4 * Math.cos(a - 0.12), 0.5 + 0.4 * Math.sin(a - 0.12)],
      [0.5 + 0.5 * Math.cos(a), 0.5 + 0.5 * Math.sin(a)],
      [0.5 + 0.4 * Math.cos(a + 0.12), 0.5 + 0.4 * Math.sin(a + 0.12)],
    ];
    polygon(g, pts);
  }
}

/** Moon: a thick crescent opening to the right. The outer edge is an elliptical arc whose
 *  half-width spans the adv box; the inner arc is shallower, its end points (the horns) sit
 *  at the box's right edge (trial measure 38x60 device in the 20 px cell). */
export function moon(g: GeomCtx): void {
  const { ctx, x, y, w, h } = g;
  const cx = x + w,
    cy = y + h / 2;
  const rx = w,
    ry = h / 2;
  ctx.moveTo(cx, y);
  ctx.ellipse(cx, cy, rx, ry, 0, -Math.PI / 2, Math.PI / 2, true);
  const s = w * 0.42,
    r2 = Math.hypot(s, ry),
    cx2 = cx + s;
  const aBot = Math.atan2(ry, -s),
    aTop = 2 * Math.PI - aBot;
  ctx.ellipse(cx2, cy, r2, ry, 0, aBot, aTop);
  ctx.closePath();
}
