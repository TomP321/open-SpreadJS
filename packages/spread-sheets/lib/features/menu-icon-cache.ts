import { drawMenuArt } from './menu-icon-dispatch.ts';

/**
 * Context-menu / filter-popup pictograms: hand-authored vector art (rects, paths,
 * strokes, a few gradient stops and font glyphs) drawn entirely by us.
 * Geometry is re-measured by eye from black-box comparison captures
 * (.probe/t66 masks); no reference raster data is embedded.
 *
 * The trial ships these pictograms as 1x bitmaps that Chromium upscales
 * smoothly at devicePixelRatio 2. We mirror that mechanism: the art is painted
 * once into an offscreen 1x canvas and blitted with image smoothing, so our
 * vector strokes get the same anti-aliased upscale the trial's sprites get.
 */
const artCache = new Map<string, HTMLCanvasElement>();

export function menuIcon(
  kind: string,
  size = 16,
  dim = false,
): HTMLCanvasElement {
  const dpr = window.devicePixelRatio || 1;
  const key = `${kind}|${size}|${dim ? 1 : 0}`;
  let art = artCache.get(key);
  if (!art) {
    art = document.createElement('canvas');
    art.width = size;
    art.height = size;
    const c = art.getContext('2d');
    if (c) drawMenuArt(c, kind, size, dim);
    artCache.set(key, art);
  }
  const canvas = document.createElement('canvas');
  canvas.width = size * dpr;
  canvas.height = size * dpr;
  canvas.style.width = `${size}px`;
  canvas.style.height = `${size}px`;
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  if (ctx) ctx.drawImage(art, 0, 0, canvas.width, canvas.height);
  // Note: Chromium snaps <canvas> raster to the device grid exactly like the
  // trial's <img> bitmaps (verified black-box: explicit transforms only shift
  // our glyphs away from the trial's), so no manual snap is applied.
  return canvas;
}
