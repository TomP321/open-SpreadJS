import type { GeomCtx } from './shape-geometry-types.ts';

/** Arc: a quarter arc centred on the box's lower-left corner, sweeping from the top-left
 *  corner to the lower-right one (the trial's arc bulges toward the upper right). */
export function arcStroke(g: GeomCtx): void {
  const { ctx, x, y, w, h } = g;
  ctx.ellipse(x, y + h, w, h, 0, 1.5 * Math.PI, 2 * Math.PI);
}

/**
 * Brackets: the trial paints the single brackets as smooth "(" / ")" arcs filling the
 * adv box (TASK 60 item 3), and the Double Bracket as one "(" and one ")" at the edges.
 */
export function bracket(g: GeomCtx, dir: number): void {
  if (dir === 2) {
    bracket({ ...g, w: g.w * 0.48 }, 1);
    bracket({ ...g, x: g.x + g.w * 0.52, w: g.w * 0.48 }, -1);
    return;
  }
  const { ctx, x, y, w, h } = g;
  if (dir > 0)
    ctx.ellipse(
      x + 0.98 * w,
      y + 0.5 * h,
      0.98 * w,
      0.5 * h,
      0,
      -Math.PI / 2,
      Math.PI / 2,
      true,
    );
  else
    ctx.ellipse(
      x + 0.02 * w,
      y + 0.5 * h,
      0.98 * w,
      0.5 * h,
      0,
      -Math.PI / 2,
      Math.PI / 2,
      false,
    );
}

/** Braces: a spine that pinches to a point at the middle of the box ("{" / "}"; 2 = "{ }"). */
export function brace(g: GeomCtx, dir: number): void {
  if (dir === 2) {
    brace({ ...g, w: g.w * 0.48 }, 1);
    brace({ ...g, x: g.x + g.w * 0.52, w: g.w * 0.48 }, -1);
    return;
  }
  const { ctx, x, y, w, h } = g;
  const fx = (f: number): number => x + (dir > 0 ? f : 1 - f) * w;
  ctx.moveTo(fx(0.9), y);
  ctx.quadraticCurveTo(fx(0.45), y + 0.05 * h, fx(0.35), y + 0.3 * h);
  ctx.quadraticCurveTo(fx(0.28), y + 0.44 * h, fx(0), y + 0.5 * h);
  ctx.quadraticCurveTo(fx(0.28), y + 0.56 * h, fx(0.35), y + 0.7 * h);
  ctx.quadraticCurveTo(fx(0.45), y + 0.95 * h, fx(0.9), y + h);
}
