import { ImageExValue } from '../calc/values.ts';
import { cachedImage } from '../features/image-cache.ts';
import type { WorkbookRenderer } from '../rendering.ts';

export function _paintImageValue(
  renderer: WorkbookRenderer,
  ctx: CanvasRenderingContext2D,
  value: ImageExValue,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  const src = String(value.value.src ?? '');
  if (!src) return;
  const image = cachedImage(src, () => renderer.schedule());
  if (!image || !image.complete || !image.naturalWidth) return;
  const sizing = Number(value.value.sizing ?? 0);
  let target: { x: number; y: number; w: number; h: number };
  if (sizing === 1) target = { x, y, w, h };
  else {
    const scale = Math.min(
      (w - 2) / image.naturalWidth,
      (h - 2) / image.naturalHeight,
      sizing === 0 ? 1 : Infinity,
    );
    const width = value.value.width
      ? Number(value.value.width)
      : image.naturalWidth * scale;
    const height = value.value.height
      ? Number(value.value.height)
      : image.naturalHeight * scale;
    target = {
      x: x + (w - width) / 2,
      y: y + (h - height) / 2,
      w: width,
      h: height,
    };
  }
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 1, y - 1, w + 2, h + 2);
  ctx.clip();
  ctx.drawImage(image, target.x, target.y, target.w, target.h);
  ctx.restore();
}
