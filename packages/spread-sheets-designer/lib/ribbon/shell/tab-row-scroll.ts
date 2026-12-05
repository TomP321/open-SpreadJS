/** Distance one arrow click moves the tab row (reference: 63px per click, clamped to the row). */
export const TAB_ROW_STEP = 63;

/** Custom property the stylesheet turns into the translation of the tab list. */
export const TAB_ROW_OFFSET_PROPERTY = '--designer-tab-row-offset';

interface TabRowParts {
  wrap: HTMLElement;
  list: HTMLElement;
}

function partsOf(nav: Element): TabRowParts | null {
  const wrap = nav.querySelector<HTMLElement>('.ant-tabs-nav-wrap');
  const list = wrap?.firstElementChild;
  return wrap && list instanceof HTMLElement ? { wrap, list } : null;
}

/** Current offset of the row in px, 0 when unscrolled. */
function offsetOf(nav: HTMLElement): number {
  return (
    Number.parseFloat(nav.style.getPropertyValue(TAB_ROW_OFFSET_PROPERTY)) || 0
  );
}

/** How far the row can move: the part of the tab list that does not fit its window. */
function maxOffset({ wrap, list }: TabRowParts): number {
  return Math.max(0, list.offsetWidth - wrap.clientWidth);
}

/** Moves the row to an offset (clamped to its range) and publishes which arrows the stylesheet shows. */
function setOffset(nav: HTMLElement, parts: TabRowParts, wanted: number): void {
  const max = maxOffset(parts);
  const offset = Math.max(0, Math.min(wanted, max));
  nav.style.setProperty(TAB_ROW_OFFSET_PROPERTY, `${offset}px`);
  nav.dataset.scrollLeft = String(offset > 0.5);
  nav.dataset.scrollRight = String(offset < max - 0.5);
}

/** Re-reads the sizes: keeps the offset inside the row and refreshes the arrows (call on resize). */
export function syncTabRowArrows(nav: Element): void {
  const parts = partsOf(nav);
  if (parts && nav instanceof HTMLElement) setOffset(nav, parts, offsetOf(nav));
}

/** Moves the row by whole steps (positive = towards the end) and refreshes the arrows. */
export function scrollTabRow(nav: Element, direction: 1 | -1): void {
  const parts = partsOf(nav);
  if (parts && nav instanceof HTMLElement)
    setOffset(nav, parts, offsetOf(nav) + direction * TAB_ROW_STEP);
}

/** Watches a tab row so the arrows follow its size; returns the disconnect function. */
export function watchTabRow(nav: Element): () => void {
  syncTabRowArrows(nav);
  const parts = partsOf(nav);
  if (!parts || typeof ResizeObserver === 'undefined') return () => undefined;
  const observer = new ResizeObserver(() => syncTabRowArrows(nav));
  observer.observe(parts.wrap);
  observer.observe(parts.list);
  return () => observer.disconnect();
}
