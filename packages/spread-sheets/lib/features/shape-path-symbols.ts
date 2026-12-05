import type { GeomCtx } from './shape-geometry-types.ts';
import { polygon } from './shape-path-primitives.ts';

/** Heart: two full elliptical lobes along the top edge joined by straight flanks to the
 *  bottom tip - the trial's heart fills its whole adv box (TASK 60 item 3 measurement). */
export function heart(g: GeomCtx): void {
  const { ctx, x, y, w, h } = g;
  const rx = w / 4,
    ry = Math.min(h / 4, w / 4);
  ctx.moveTo(x, y + ry);
  ctx.ellipse(x + w / 4, y + ry, rx, ry, 0, Math.PI, 0, false);
  ctx.ellipse(x + (3 * w) / 4, y + ry, rx, ry, 0, Math.PI, 0, false);
  ctx.lineTo(x + w / 2, y + h);
  ctx.closePath();
}

export function chevronLike(g: GeomCtx, notch: number): void {
  polygon(g, [
    [0, 0],
    [1 - notch, 0],
    [1, 0.5],
    [1 - notch, 1],
    [0, 1],
    [notch, 0.5],
  ]);
}

export function gear(g: GeomCtx, teeth: number): void {
  // Gear: `teeth` rectangular cogs on a round body (square cogs with a constant tooth pitch,
  // which is how the trial's gear6/gear9 read at 20px). No centre hole: the trial's gears have
  // none in the gallery.
  const pts: [number, number][] = [];
  const outer = 0.5,
    inner = 0.42,
    step = (Math.PI * 2) / teeth,
    top = step * 0.42;
  for (let i = 0; i < teeth; i++) {
    const a = i * step - Math.PI / 2;
    pts.push([0.5 + inner * Math.cos(a), 0.5 + inner * Math.sin(a)]);
    pts.push([0.5 + outer * Math.cos(a), 0.5 + outer * Math.sin(a)]);
    pts.push([
      0.5 + outer * Math.cos(a + top),
      0.5 + outer * Math.sin(a + top),
    ]);
    pts.push([
      0.5 + inner * Math.cos(a + top),
      0.5 + inner * Math.sin(a + top),
    ]);
  }
  polygon(g, pts);
}
