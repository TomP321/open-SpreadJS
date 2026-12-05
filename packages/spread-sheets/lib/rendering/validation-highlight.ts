import { cachedImage } from '../features/image-cache.ts';
import { canvasColor as resolveColor } from '../colors.ts';
import { type Rect } from '../rendering-geometry.ts';
import type { WorkbookRenderer } from '../rendering.ts';

export function drawValidationHighlight(
  renderer: WorkbookRenderer,
  ctx: CanvasRenderingContext2D,
  style: { type?: number; color?: string; position?: number; image?: string },
  rect: Rect,
): void {
  const color = resolveColor(style.color ?? 'red');
  const type = style.type ?? 0;
  ctx.save();
  if (type === 1) {
    // Dog-ear: a folded triangle painted into the top-right corner.
    const size = Math.min(10, rect.width, rect.height);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(rect.x + rect.width - size - 1, rect.y + 1);
    ctx.lineTo(rect.x + rect.width - 1, rect.y + 1);
    ctx.lineTo(rect.x + rect.width - 1, rect.y + size + 1);
    ctx.closePath();
    ctx.fill();
  } else if (type === 2) {
    const position = style.position ?? 4;
    const size = Math.min(16, rect.height - 2, rect.width - 2);
    let x = rect.x + 2,
      y = rect.y + Math.round((rect.height - size) / 2);
    switch (position) {
      case 0:
        x = rect.x + 1;
        y = rect.y + 1;
        break;
      case 1:
        x = rect.x + rect.width - size - 1;
        y = rect.y + 1;
        break;
      case 2:
        x = rect.x + rect.width - size - 1;
        y = rect.y + rect.height - size - 1;
        break;
      case 3:
        x = rect.x + 1;
        y = rect.y + rect.height - size - 1;
        break;
      case 5:
        x = rect.x + rect.width - size - 2;
        break;
    }
    const image = style.image
      ? cachedImage(style.image, () => renderer.schedule())
      : null;
    if (image && image.complete && image.naturalWidth) {
      ctx.drawImage(image, x, y, size, size);
    } else {
      // Default invalid-data flag: a filled circle with a white cross.
      const cx = x + size / 2,
        cy = y + size / 2,
        r = size / 2 - 1;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(1, r), 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      const k = Math.max(1, r * 0.55);
      ctx.beginPath();
      ctx.moveTo(cx - k, cy - k);
      ctx.lineTo(cx + k, cy + k);
      ctx.moveTo(cx + k, cy - k);
      ctx.lineTo(cx - k, cy + k);
      ctx.stroke();
    }
  } else {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(
      rect.x + rect.width / 2,
      rect.y + rect.height / 2,
      rect.width / 2 + 4,
      rect.height / 2 + 4,
      0,
      0,
      Math.PI * 2,
    );
    ctx.stroke();
  }
  ctx.restore();
}
