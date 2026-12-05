export interface Raster {
  width: number;
  height: number;
  rgb: Uint8Array;
  alpha: Uint8Array | null;
}

/** Pixel dimensions of a drawable source, or null when it has none. */
export function sourceSize(
  source: CanvasImageSource,
): { width: number; height: number } | null {
  if (!source || typeof source !== 'object') return null;
  // `in` guards narrow the CanvasImageSource union: only images have the
  // natural* size, SVG elements report width/height as SVGAnimatedLength.
  let width = 0;
  let height = 0;
  if ('naturalWidth' in source) {
    // Load-fallback like the reference measured: natural size, else the element size.
    width = source.naturalWidth || source.width;
    height = source.naturalHeight || source.height;
  } else if ('width' in source) {
    const sourceWidth: unknown = source.width;
    const sourceHeight: unknown = source.height;
    width = typeof sourceWidth === 'number' ? sourceWidth : 0;
    height = typeof sourceHeight === 'number' ? sourceHeight : 0;
  }
  return width > 0 && height > 0 ? { width, height } : null;
}

/** Split RGBA pixels into an RGB stream and an alpha stream (null when opaque). */
export function splitRgba(
  pixels: Uint8ClampedArray | Uint8Array,
  width: number,
  height: number,
): Raster {
  const count = width * height;
  const rgb = new Uint8Array(count * 3);
  const alpha = new Uint8Array(count);
  let transparent = false;
  for (let i = 0; i < count; i++) {
    rgb[i * 3] = pixels[i * 4]!;
    rgb[i * 3 + 1] = pixels[i * 4 + 1]!;
    rgb[i * 3 + 2] = pixels[i * 4 + 2]!;
    const a = pixels[i * 4 + 3]!;
    alpha[i] = a;
    if (a !== 255) transparent = true;
  }
  return { width, height, rgb, alpha: transparent ? alpha : null };
}

/**
 * Read the pixels of a canvas image source. Canvas-like sources answer
 * `getImageData` directly (also in tests); images go through an offscreen copy,
 * which needs a DOM. `count` receives the reason when nothing could be read.
 */
export function rasterize(
  source: CanvasImageSource,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  count: (key: string) => void,
): Raster | null {
  const width = Math.max(1, Math.round(sw)),
    height = Math.max(1, Math.round(sh));
  const context = 'getContext' in source ? source.getContext('2d') : null;
  if (context?.getImageData) {
    try {
      return splitRgba(
        context.getImageData(Math.round(sx), Math.round(sy), width, height)
          .data,
        width,
        height,
      );
    } catch {
      /* fall through to the offscreen copy */
    }
  }
  const doc: Document | undefined = globalThis.document;
  if (doc?.createElement) {
    try {
      const canvas = doc.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const offscreen = canvas.getContext('2d');
      if (!offscreen?.getImageData || !offscreen.drawImage) {
        count('drawImage:no-2d-context');
        return null;
      }
      offscreen.drawImage(source, sx, sy, sw, sh, 0, 0, width, height);
      return splitRgba(
        offscreen.getImageData(0, 0, width, height).data,
        width,
        height,
      );
    } catch {
      count('drawImage:rasterize-failed');
      return null;
    }
  }
  count('drawImage:no-rasterizer');
  return null;
}
