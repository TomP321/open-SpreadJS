import { DEFAULT_COLOR_LIST } from './color-schemes.ts';
import { resolveToken } from './colors-resolve.ts';

/** The trial's default resolved palette (theme accents 1..3 measured srgb). */
export function dataChartPalette(
  list: string[] = DEFAULT_COLOR_LIST,
): [number, number, number][] {
  return list.map((token) => {
    const css = resolveToken(undefined, token) ?? token;
    const hex = /^#([0-9a-f]{6})$/i.exec(css);
    if (hex) {
      const n = parseInt(hex[1], 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    const rgb = /^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/i.exec(css);
    if (rgb) return [Number(rgb[1]), Number(rgb[2]), Number(rgb[3])];
    return [68, 114, 196];
  });
}
