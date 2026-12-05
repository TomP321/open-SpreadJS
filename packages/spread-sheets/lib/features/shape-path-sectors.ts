import type { GeomCtx } from './shape-geometry-types.ts';
import { min } from './shape-path-primitives.ts';

export function wedge(g: GeomCtx, from: number, to: number): void {
  const { ctx, x, y, w, h } = g;
  ctx.moveTo(x + w / 2, y + h / 2);
  ctx.arc(x + w / 2, y + h / 2, min(w, h) / 2, from, to);
  ctx.closePath();
}

export function arcChord(g: GeomCtx): void {
  // Chord: a circle cut by a straight line (the closing edge) — the trial keeps the
  // major segment, so the flat edge runs across the upper-right quadrant.
  const { ctx, x, y, w, h } = g;
  const r = min(w, h) / 2,
    cx = x + w / 2,
    cy = y + h / 2;
  ctx.moveTo(
    cx + r * Math.cos(1.5 * Math.PI),
    cy + r * Math.sin(1.5 * Math.PI),
  );
  ctx.arc(cx, cy, r, 1.5 * Math.PI, 2 * Math.PI, true);
  ctx.closePath();
}

export function tearDrop(g: GeomCtx): void {
  // Tear: a round body with the point at the upper right, joined by the two tangents. The arc
  // has to run the LONG way round (through the far side); ending at base - spread clockwise
  // collapses the tear into a small hook in one corner. The body circle is tangent to the
  // box's left and bottom edges so the icon fills its adv box (trial measure, TASK 60 item 3).
  const { ctx, x, y, w, h } = g;
  const tipX = x + w,
    tipY = y;
  const r = Math.min(w * 0.44, h * 0.46);
  const cx = x + w * 0.45,
    cy = y + h * 0.52;
  const dist = Math.hypot(tipX - cx, tipY - cy);
  const base = Math.atan2(tipY - cy, tipX - cx);
  const spread = Math.acos(Math.min(1, r / dist));
  ctx.moveTo(tipX, tipY);
  ctx.arc(cx, cy, r, base + spread, base - spread, false);
  ctx.closePath();
}

/** Pie Wedge: a quarter disc tucked into the lower-right corner (the trial fills the cell). */
export function cornerWedge(g: GeomCtx): void {
  const { ctx, x, y, w, h } = g;
  const r = min(w, h);
  ctx.moveTo(x + w, y + h);
  ctx.arc(x + w, y + h, r, Math.PI, 1.5 * Math.PI);
  ctx.closePath();
}
