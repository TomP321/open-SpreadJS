/* TASK 111: cell backgrounds written by the trial's Format Cells > Fill dialog can be
 * objects, not color strings:
 *   pattern  — { type: 1..18 (PatternType), patternColor, backgroundColor }
 *   gradient — { degree, stops: [{color, position}] } (linear, CSS-like angle:
 *              0 = bottom→top, 90 = left→right, probed on the trial) or
 *              { type: 'path', left, top, right, bottom, stops } (From corner = 0,
 *              From center = 0.5 — probed on the trial).
 * Pattern geometry was pixel-measured on the trial (4px period, 2px ink for the dark
 * line/grid families, full ink for solid); the remaining families follow the same
 * dark=2px / light=1px square-wave model. Drawn entirely by our own code. */

type ColorFn = (input: string) => string;

interface GradientStop { color?: string; position?: number }

export function isFillObject(backColor: unknown): boolean {
  return !!backColor && typeof backColor === 'object';
}

/** Paint an object backColor over the rect; the caller keeps its clip/rect choices.
 * `ax`/`ay` are the cell origin the pattern waves anchor to when the rect itself is a
 * bleed box (the caller expands fills by a pixel to swallow gridlines). */
export function paintFillObject(ctx: CanvasRenderingContext2D, back: Record<string, unknown>, x: number, y: number, w: number, h: number, resolve: ColorFn, ax = x, ay = y): void {
  const stops = Array.isArray(back.stops) ? (back.stops as GradientStop[]) : undefined;
  if (stops && stops.length) {
    paintGradient(ctx, back, stops, x, y, w, h, resolve);
    return;
  }
  if (typeof back.type === 'number') {
    paintPattern(ctx, back, x, y, w, h, resolve, ax, ay);
    return;
  }
  // Unknown object shape: paint the base color if any (the trial falls back the same).
  const base = back.backgroundColor ?? back.color;
  if (typeof base === 'string') { ctx.fillStyle = resolve(base); ctx.fillRect(x, y, w, h); }
}

function paintGradient(ctx: CanvasRenderingContext2D, back: Record<string, unknown>, stops: GradientStop[], x: number, y: number, w: number, h: number, resolve: ColorFn): void {
  const sorted = [...stops].sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
  let grad: CanvasGradient;
  if (back.type === 'path') {
    // Radial-ish "path" fill: the focal point in relative cell coords (0/0 = corner,
    // 0.5/0.5 = center — trial), radius reaches the farthest cell corner.
    const fx = x + w * Number(back.left ?? 0.5);
    const fy = y + h * Number(back.top ?? 0.5);
    const r = Math.max(Math.hypot(x - fx, y - fy), Math.hypot(x + w - fx, y - fy), Math.hypot(x - fx, y + h - fy), Math.hypot(x + w - fx, y + h - fy));
    grad = ctx.createRadialGradient(fx, fy, 0, fx, fy, Math.max(1, r));
  } else {
    const degree = Number(back.degree ?? 0);
    const rad = (degree * Math.PI) / 180;
    const dx = Math.sin(rad), dy = -Math.cos(rad);
    const len = Math.abs(w * dx) + Math.abs(h * dy);
    const cx = x + w / 2, cy = y + h / 2;
    grad = ctx.createLinearGradient(cx - (dx * len) / 2, cy - (dy * len) / 2, cx + (dx * len) / 2, cy + (dy * len) / 2);
  }
  for (const stop of sorted) {
    const pos = Math.max(0, Math.min(1, Number(stop.position ?? 0)));
    try { grad.addColorStop(pos, resolve(String(stop.color ?? '#ffffff'))); } catch { /* out-of-range after rounding */ }
  }
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
}

function paintPattern(ctx: CanvasRenderingContext2D, back: Record<string, unknown>, x: number, y: number, w: number, h: number, resolve: ColorFn, ax: number, ay: number): void {
  const ink = resolve(String(back.patternColor ?? '#000000'));
  const base = typeof back.backgroundColor === 'string' && back.backgroundColor ? resolve(back.backgroundColor) : '';
  if (base) { ctx.fillStyle = base; ctx.fillRect(x, y, w, h); }
  const type = Math.round(Number(back.type));
  if (type === 1) { ctx.fillStyle = ink; ctx.fillRect(x, y, w, h); return; }
  const px = (xx: number, yy: number, on: boolean): void => { if (on) ctx.fillRect(x + xx, y + yy, 1, 1); };
  ctx.fillStyle = ink;
  // The trial anchors the 4px waves to the fill rect's top-left; each family carries the
  // phase measured on the trial canvas: line patterns ink mod-4 {1,2}, the
  // grid/trellis/diagonal families {2,3}, the light variants one thin row of those.
  const lineWave = (v: number): boolean => v % 4 === 1 || v % 4 === 2;
  const gridWave = (v: number): boolean => v % 4 >= 2;
  const thinLine = (v: number): boolean => v % 4 === 1;
  const thinGrid = (v: number): boolean => v % 4 === 2;
  for (let yy = 0; yy < h; yy++) {
    for (let xx = 0; xx < w; xx++) {
      const X = Math.round(x + xx - ax), Y = Math.round(y + yy - ay);
      let on = false;
      switch (type) {
        case 2: on = (X + Y) % 2 === 0; break;                 // darkGray ~50% dither
        case 3: on = X % 2 === 0 && Y % 2 === 0; break;        // mediumGray ~25%
        case 4: on = X % 4 === 0 && Y % 4 === 0; break;        // lightGray ~12.5%
        case 5: on = (X % 4 === 0 && Y % 4 === 0) || (X % 4 === 2 && Y % 4 === 2); break; // gray125
        case 6: on = X % 8 === 0 && Y % 8 === 0; break;        // gray0625
        case 7: on = lineWave(Y); break;                        // darkHorizontal (measured)
        case 8: on = lineWave(X); break;                        // darkVertical
        case 9: on = (((X - Y) % 4) + 4) % 4 >= 2; break;       // darkDown (\ bands)
        case 10: on = (((X + Y) % 4) + 4) % 4 >= 2; break;      // darkUp (/ bands)
        case 11: on = gridWave(X) !== gridWave(Y); break;       // darkGrid (measured XOR)
        case 12: on = gridWave(X) && gridWave(Y); break;        // darkTrellis (crossings)
        case 13: on = thinLine(Y); break;                       // lightHorizontal
        case 14: on = thinLine(X); break;                       // lightVertical
        case 15: on = (((X - Y) % 4) + 4) % 4 === 2; break;     // lightDown
        case 16: on = (((X + Y) % 4) + 4) % 4 === 2; break;     // lightUp
        case 17: on = thinGrid(X) !== thinGrid(Y); break;       // lightGrid
        case 18: on = thinGrid(X) && thinGrid(Y); break;        // lightTrellis
        default: on = false;
      }
      px(xx, yy, on);
    }
  }
}
