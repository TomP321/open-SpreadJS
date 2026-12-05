/**
 * Shared decode cache for image sources (data URLs stay cached across repaints).
 *
 * TASK 129: bounded LRU. A long session that repeatedly opens workbooks with
 * images (each data URL unique) must not keep every decoded HTMLImageElement
 * alive forever; the Map insertion order is the LRU order, so re-touching an
 * entry re-appends it and the oldest is evicted when the cap is exceeded.
 */
const MAX_CACHED_IMAGES = 64;
const cache = new Map<string, HTMLImageElement>();

export function cachedImage(
  src: string,
  onLoaded: () => void,
): HTMLImageElement | null {
  const existing = cache.get(src);
  if (existing) {
    // refresh LRU position
    cache.delete(src);
    cache.set(src, existing);
    return existing.complete ? existing : null;
  }
  if (typeof Image === 'undefined') return null;
  const image = new Image();
  image.onload = onLoaded;
  image.onerror = onLoaded;
  image.src = src;
  cache.set(src, image);
  while (cache.size > MAX_CACHED_IMAGES) {
    const oldest = cache.keys().next();
    if (oldest.done) break;
    cache.delete(oldest.value);
  }
  return null;
}

/** @internal test hook: current number of cached images. */
export function _cachedImageCount(): number {
  return cache.size;
}

/** @internal test hook: drop every cached image (not used by product code). */
export function _clearCachedImages(): void {
  cache.clear();
}
