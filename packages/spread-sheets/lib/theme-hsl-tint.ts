import type { ColorRGBA } from './theme-types.ts';

/**
 * Tint/shade by interpolating LIGHTNESS in HSL space (TASK 105, trial probes:
 * `accent 1 -20` answers `#327ec2`, far from a flat RGB blend): the hue and
 * saturation are kept, lightness moves towards white (positive percent) or
 * black (negative). Charts and the render palette keep the existing linear
 * `tintColor` semantics.
 */
export function hslTint(color: ColorRGBA, percent: number): ColorRGBA {
  const t = Math.max(-1, Math.min(1, Number(percent) / 100 || 0));
  const r = color.r / 255,
    g = color.g / 255,
    b = color.b / 255;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (d !== 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / d + 2) / 6;
    else h = ((r - g) / d + 4) / 6;
  }
  const l2 = l + ((t < 0 ? 0 : 1) - l) * Math.abs(t);
  const hue2rgb = (p: number, q: number, tt: number): number => {
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = l2 < 0.5 ? l2 * (1 + s) : l2 + s - l2 * s;
  const p = 2 * l2 - q;
  return {
    a: color.a,
    r: Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, h) * 255),
    b: Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
  };
}
