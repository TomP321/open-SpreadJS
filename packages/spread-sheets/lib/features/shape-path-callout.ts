import type { GeomCtx } from './shape-geometry-types.ts';
import { polygon, roundedRect, min, ellipse } from './shape-path-primitives.ts';

export function arrowCallout(
  g: GeomCtx,
  kind: 'rect' | 'round' | 'oval' | 'cloud',
): void {
  // Leader at 45 degrees from the top-left corner plus the callout body.
  const ctx = g.ctx;
  polygon(g, [
    [0, 0],
    [0.36, 0.36],
  ]);
  ctx.moveTo(g.x + 0.36 * g.w, g.y + 0.36 * g.h);
  const body: GeomCtx = {
    ctx,
    x: g.x + 0.36 * g.w,
    y: g.y + 0.36 * g.h,
    w: 0.64 * g.w,
    h: 0.64 * g.h,
  };
  switch (kind) {
    case 'rect':
      polygon(body, [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]);
      break;
    case 'round':
      roundedRect(body, min(body.w, body.h) * 0.16);
      break;
    case 'oval':
      ellipse(body);
      break;
    default:
      cloud(body);
  }
}

export function cloud(g: GeomCtx): void {
  // Cloud: six quadratic lobes (left, two along the top, right, two along the bottom).
  // The control points sit slightly outside the adv box so the stroke reaches all edges,
  // matching the trial's icon (TASK 60 item 3).
  const { ctx, x, y, w, h } = g;
  const P = (fx: number, fy: number): [number, number] => [
    x + fx * w,
    y + fy * h,
  ];
  const lobe = (cx: number, cy: number, px: number, py: number): void => {
    const c = P(cx, cy),
      p = P(px, py);
    ctx.quadraticCurveTo(c[0], c[1], p[0], p[1]);
  };
  const start = P(0, 0.56);
  ctx.moveTo(start[0], start[1]);
  lobe(-0.16, 0.28, 0.22, 0.24);
  lobe(0.16, -0.3, 0.44, 0.2);
  lobe(0.62, -0.26, 0.74, 0.26);
  lobe(1.12, 0.24, 0.98, 0.58);
  lobe(0.96, 0.98, 0.66, 0.82);
  lobe(0.42, 1.1, 0.24, 0.8);
  lobe(0.02, 0.78, 0, 0.56);
  ctx.closePath();
}
