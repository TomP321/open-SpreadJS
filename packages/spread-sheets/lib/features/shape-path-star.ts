import type { GeomCtx } from './shape-geometry-types.ts';
import { polygon } from './shape-path-primitives.ts';
import { normalize } from './shape-path-polygons.ts';

/** Pointed star with `points` outer tips; inner radius fraction `deep`.
 *  High-tip-count stars/bursts (10+) are drawn with flat-topped trapezoid teeth - the
 *  stepped-sun silhouette the trial uses for those presets at icon size. */
export function star(
  g: GeomCtx,
  points: number,
  deep: number,
  ryFactor = 1,
  sharp = false,
): void {
  const pts: [number, number][] = [];
  if (points >= 10 && !sharp) {
    const d = (Math.PI / points) * 0.5;
    for (let i = 0; i < points; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / points;
      const v = a + Math.PI / points;
      pts.push([
        0.5 + 0.5 * Math.cos(a - d),
        0.5 + 0.5 * ryFactor * Math.sin(a - d),
      ]);
      pts.push([
        0.5 + 0.5 * Math.cos(a + d),
        0.5 + 0.5 * ryFactor * Math.sin(a + d),
      ]);
      pts.push([
        0.5 + 0.5 * deep * Math.cos(v),
        0.5 + 0.5 * ryFactor * deep * Math.sin(v),
      ]);
    }
  } else {
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? 0.5 : 0.5 * deep;
      const a = -Math.PI / 2 + (i * Math.PI) / points;
      pts.push([0.5 + r * Math.cos(a), 0.5 + r * ryFactor * Math.sin(a)]);
    }
  }
  polygon(g, normalize(pts));
}

/** 4-Point Star: the trial's sparkle has concave curved flanks, not straight ones. */
export function fourPointStar(g: GeomCtx): void {
  const { ctx, x, y, w, h } = g;
  const P = (fx: number, fy: number): [number, number] => [
    x + fx * w,
    y + fy * h,
  ];
  ctx.moveTo(x + w / 2, y);
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    const to = P(
      0.5 + 0.5 * Math.sin(a + Math.PI / 2),
      0.5 - 0.5 * Math.cos(a + Math.PI / 2),
    );
    const c = P(
      0.5 + 0.09 * Math.sin(a + Math.PI / 4),
      0.5 - 0.09 * Math.cos(a + Math.PI / 4),
    );
    ctx.quadraticCurveTo(c[0], c[1], to[0], to[1]);
  }
  ctx.closePath();
}
