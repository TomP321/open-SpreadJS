import type { GeomCtx } from './shape-geometry-types.ts';
import { polygon } from './shape-path-primitives.ts';

export function ribbon(g: GeomCtx, kind: number): void {
  // Ribbon banners (TASK 60 item 3, trial measures): a horizontal arch band whose ellipse
  // spans the full adv box width, with forked banner tails hanging from both arch ends.
  // kind 1 = Up (arch over the top), 2 = Down (mirrored), 3/4 = the curved variants with
  // pointed instead of forked tails, 0 = the Left-Right Ribbon: a flat stepped double arrow.
  const { ctx, x, y, w, h } = g;
  if (kind === 0) {
    polygon(g, [
      [0, 0.45],
      [0.3, 0.02],
      [0.3, 0.26],
      [0.46, 0.26],
      [0.46, 0.02],
      [0.7, 0.02],
      [0.7, 0.24],
      [1, 0.56],
      [0.7, 0.97],
      [0.7, 0.74],
      [0.54, 0.74],
      [0.54, 0.52],
      [0.3, 0.52],
      [0.3, 0.78],
    ]);
    return;
  }
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  if (kind === 2 || kind === 4) ctx.scale(1, -1);
  const curved = kind === 3 || kind === 4;
  const cx = 0,
    cy = h * 0.5 - h / 2;
  const rx = w * 0.49,
    rxi = w * 0.23;
  const ryi = h * 0.2;
  const xL = -w * 0.49,
    xR = w * 0.49;
  const xLi = -w * 0.23,
    xRi = w * 0.23;
  const legBot = h / 2;
  ctx.moveTo(xL, legBot);
  ctx.lineTo(xL, cy);
  ctx.ellipse(cx, cy, rx, h * 0.48, 0, Math.PI, 0, false);
  ctx.lineTo(xR, legBot * (curved ? 0.92 : 1));
  if (curved) {
    ctx.lineTo(xR * 0.55, legBot * 0.6);
    ctx.lineTo(xRi, legBot * 0.92);
  } else {
    ctx.lineTo(xRi + (xR - xRi) * 0.5, legBot * 0.72);
    ctx.lineTo(xRi, legBot);
  }
  ctx.lineTo(xRi, cy);
  ctx.ellipse(cx, cy, rxi, ryi, 0, 0, Math.PI, true);
  ctx.lineTo(xLi, legBot);
  if (curved) {
    ctx.lineTo(xLi * 0.55, legBot * 0.6);
    ctx.lineTo(xL, legBot * 0.92);
  } else {
    ctx.lineTo((xLi + xL) / 2, legBot * 0.72);
    ctx.lineTo(xL, legBot);
  }
  ctx.closePath();
  ctx.restore();
}

/** Scroll banners: a straight panel between two rolled bars; the bars span the full box,
 *  so the icon fills its adv box (trial measure). Horizontal = the 90° rotated variant. */
export function scroll(g: GeomCtx, horizontal: boolean): void {
  const body: [number, number][][] = [
    [
      [0.32, 0.14],
      [0.68, 0.14],
      [0.68, 0.86],
      [0.32, 0.86],
    ],
    [
      [0, 0],
      [1, 0],
      [1, 0.22],
      [0, 0.22],
    ],
    [
      [0, 0.78],
      [1, 0.78],
      [1, 1],
      [0, 1],
    ],
    [
      [0.5, 0.14],
      [0.5, 0],
      [0.68, 0],
      [0.68, 0.14],
    ],
    [
      [0.32, 0.86],
      [0.32, 1],
      [0.5, 1],
      [0.5, 0.86],
    ],
  ];
  for (const p of body)
    polygon(g, horizontal ? p.map(([a, b]): [number, number] => [b, a]) : p);
}
