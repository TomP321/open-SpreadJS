import type { Slicer } from './slicer.ts';

/** Offscreen PNG of the slicer (our own drawing, no cached trial bitmaps). */
export function imageSource(slicer: Slicer, _force: boolean): string {
  if (typeof document === 'undefined') return '';
  const width = Math.max(1, Math.round(Number(slicer.width())));
  const height = Math.max(1, Math.round(Number(slicer.height())));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  slicer._paintInto(ctx, 1);
  try {
    return canvas.toDataURL('image/png');
  } catch {
    return '';
  }
}
