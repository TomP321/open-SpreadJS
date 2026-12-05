import type { GeomCtx } from './shape-geometry-types.ts';

const point = (g: GeomCtx, fx: number, fy: number): [number, number] => [
  g.x + fx * g.w,
  g.y + fy * g.h,
];

export const min = (a: number, b: number): number => Math.min(a, b);

export function polygon(
  g: GeomCtx,
  pts: [number, number][],
  close = true,
): void {
  pts.forEach(([fx, fy], i) => {
    const [px, py] = point(g, fx, fy);
    if (i === 0) g.ctx.moveTo(px, py);
    else g.ctx.lineTo(px, py);
  });
  if (close) g.ctx.closePath();
}

export function ellipse(
  g: GeomCtx,
  fx = 0.5,
  fy = 0.5,
  rfx = 0.5,
  rfy = 0.5,
): void {
  g.ctx.ellipse(
    g.x + fx * g.w,
    g.y + fy * g.h,
    Math.abs(rfx * g.w),
    Math.abs(rfy * g.h),
    0,
    0,
    Math.PI * 2,
  );
}

export function roundedRect(g: GeomCtx, r: number): void {
  const { ctx, x, y, w, h } = g;
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}
