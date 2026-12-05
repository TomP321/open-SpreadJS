import type { Worksheet } from '../worksheet.ts';
import type { PrintTargetContext, RectXYWH } from './target-context.ts';
import type { paintLayout } from './paint-layout.ts';
import type { PageImageMap } from './print-images.ts';

export function paintPictures(
  ctx: PrintTargetContext,
  sheet: Worksheet,
  scale: number,
  area: RectXYWH,
  layout: ReturnType<typeof paintLayout>,
  images: PageImageMap,
): void {
  const { rows, columns, rowLayout, colLayout } = layout;
  // Anchored pictures (TASK 117 probe `off-pics.pdf`): each picture prints on
  // the page(s) carrying its anchor row/column, at the anchor's page position
  // plus its offset within the anchor cell, scaled with the page.
  if (rows.length && columns.length) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(area.x, area.y, area.width, area.height);
    ctx.clip();
    for (const pic of sheet.pictures.all()) {
      if (pic.isVisible() === false) continue;
      // Only the picture subtype exposes src(); keep the optional call on the original object.
      const src = (pic as typeof pic & { src?: () => unknown }).src?.();
      const image = typeof src === 'string' ? images[src] : undefined;
      if (!image) continue;
      const px = Number(pic.x()),
        py = Number(pic.y());
      const anchorRow = Math.max(
        0,
        Math.min(rowLayout.indexAtOffset(py), rowLayout.count - 1),
      );
      const anchorCol = Math.max(
        0,
        Math.min(colLayout.indexAtOffset(px), colLayout.count - 1),
      );
      const at = rows.find((r) => r.index === anchorRow);
      const left = columns.find((c) => c.index === anchorCol);
      if (!at || !left) continue;
      ctx.drawImage(
        image,
        left.x + (px - colLayout.prefixSum(anchorCol)) * scale,
        at.y + (py - rowLayout.prefixSum(anchorRow)) * scale,
        Number(pic.width()) * scale,
        Number(pic.height()) * scale,
      );
    }
    ctx.restore();
  }
}

export function watermarkMatchesPage(
  spec: string,
  pageNumber: number,
): boolean {
  const text = String(spec ?? 'all')
    .trim()
    .toLowerCase();
  if (!text || text === 'all') return true;
  if (text === 'odd') return pageNumber % 2 === 1;
  if (text === 'even') return pageNumber % 2 === 0;
  return text.split(',').some((part) => {
    const chunk = part.trim();
    if (!chunk) return false;
    const dash = chunk.split('-');
    const start = Number.parseInt(dash[0], 10);
    const end = dash.length > 1 ? Number.parseInt(dash[1], 10) : start;
    return (
      Number.isFinite(start) &&
      pageNumber >= start &&
      pageNumber <= (Number.isFinite(end) ? end : start)
    );
  });
}

export function drawBackgroundImage(
  ctx: PrintTargetContext,
  image: HTMLImageElement,
  option: { layout?: unknown },
  area: RectXYWH,
): void {
  if (option.layout === 'repeat') {
    const pattern = ctx.createPattern(image, 'repeat');
    if (pattern) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(area.x, area.y, area.width, area.height);
      ctx.clip();
      ctx.fillStyle = pattern;
      ctx.fillRect(area.x, area.y, area.width, area.height);
      ctx.restore();
      return;
    }
  }
  ctx.drawImage(image, area.x, area.y, area.width, area.height);
}
