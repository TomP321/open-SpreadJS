import type { Worksheet } from '../worksheet.ts';

/** Image sources referenced by a sheet's print setup (background, watermark, header/footer). */
export function collectPrintImages(sheet: Worksheet): string[] {
  const sources: string[] = [];
  const bg = sheet.getBackgroundImageInfo();
  if (bg.backgroundImage) sources.push(bg.backgroundImage);
  const pi = sheet.printInfo();
  for (const item of pi.watermark())
    if (item.imageSrc) sources.push(item.imageSrc);
  // Printed pictures are embedded too (TASK 117: the trial's PDF carries one
  // image XObject per page for every anchored picture).
  for (const pic of sheet.pictures.all()) {
    // Only the picture subtype exposes src(); keep the optional call on the original object.
    const src = (pic as typeof pic & { src?: () => unknown }).src?.();
    if (typeof src === 'string' && src) sources.push(src);
  }
  for (const scope of Object.values(pi.pageHeaderFooter())) {
    if (!scope) continue;
    for (const part of [scope.header, scope.footer])
      // Preserve the image-slot literal keys for indexing the partial section.
      for (const key of ['leftImage', 'centerImage', 'rightImage'] as const)
        if (part?.[key]) sources.push(part[key]);
  }
  return [...new Set(sources)];
}

/** Preloaded print images keyed by their source. */
export type PageImageMap = Record<string, HTMLImageElement>;

/** Preload images with a bounded wait so printing never hangs on broken srcs. */
export function loadPrintImages(sources: string[]): Promise<PageImageMap> {
  const done: PageImageMap = {};
  if (typeof Image === 'undefined' || !sources.length)
    return Promise.resolve(done);
  return new Promise((resolve) => {
    let pending = sources.length;
    let settled = false;
    const finish = (): void => {
      if (settled) return;
      settled = true;
      resolve(done);
    };
    const timer = setTimeout(finish, 1500);
    for (const src of sources) {
      const image = new Image();
      const settle = (ok: boolean): void => {
        if (ok) done[src] = image;
        if (--pending <= 0) {
          clearTimeout(timer);
          finish();
        }
      };
      image.onload = () => settle(true);
      image.onerror = () => settle(false);
      image.src = src;
    }
  });
}
