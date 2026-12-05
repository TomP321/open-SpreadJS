import type { ColorFn, GradientStop } from './fill-object-types.ts';

export function paintGradient(
  ctx: CanvasRenderingContext2D,
  back: Record<string, unknown>,
  stops: GradientStop[],
  x: number,
  y: number,
  w: number,
  h: number,
  resolve: ColorFn,
): void {
  const sorted = [...stops].sort(
    (a, b) => (a.position ?? 0) - (b.position ?? 0),
  );
  let grad: CanvasGradient;
  if (back.type === 'path') {
    // Radial-ish "path" fill: the focal point in relative cell coords (0/0 = corner,
    // 0.5/0.5 = center — trial), radius reaches the farthest cell corner.
    const fx = x + w * Number(back.left ?? 0.5);
    const fy = y + h * Number(back.top ?? 0.5);
    const r = Math.max(
      Math.hypot(x - fx, y - fy),
      Math.hypot(x + w - fx, y - fy),
      Math.hypot(x - fx, y + h - fy),
      Math.hypot(x + w - fx, y + h - fy),
    );
    grad = ctx.createRadialGradient(fx, fy, 0, fx, fy, Math.max(1, r));
  } else {
    const degree = Number(back.degree ?? 0);
    const rad = (degree * Math.PI) / 180;
    const dx = Math.sin(rad),
      dy = -Math.cos(rad);
    const len = Math.abs(w * dx) + Math.abs(h * dy);
    const cx = x + w / 2,
      cy = y + h / 2;
    grad = ctx.createLinearGradient(
      cx - (dx * len) / 2,
      cy - (dy * len) / 2,
      cx + (dx * len) / 2,
      cy + (dy * len) / 2,
    );
  }
  for (const stop of sorted) {
    const pos = Math.max(0, Math.min(1, Number(stop.position ?? 0)));
    try {
      grad.addColorStop(pos, resolve(String(stop.color ?? '#ffffff')));
    } catch {
      /* out-of-range after rounding */
    }
  }
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
}
