import { rasterize, sourceSize } from './pdf-raster.ts';

/** Average colour of a pattern source, used instead of a real tiling pattern. */
export function averageColor(source: unknown, count: (key: string) => void): string {
  count('createPattern');
  const size = source ? sourceSize(source as CanvasImageSource) : null;
  const raster = size ? rasterize(source as CanvasImageSource, 0, 0, size.width, size.height, count) : null;
  if (!raster) return '#808080';
  const total = raster.width * raster.height;
  let r = 0, g = 0, b = 0;
  for (let i = 0; i < total; i++) {
    r += raster.rgb[i * 3]!;
    g += raster.rgb[i * 3 + 1]!;
    b += raster.rgb[i * 3 + 2]!;
  }
  const hex = (v: number): string => Math.round(v / total).toString(16).padStart(2, '0');
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}
