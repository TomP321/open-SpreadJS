/**
 * Floating object as the designer's Selection panel and object menus drive it.
 * The contract's `FloatingObject` has the same trio; our core shape objects add
 * the picture extras, so the collections are unified through this view.
 */
export interface SelectableObject {
  name(value?: string): unknown;
  isSelected(value?: boolean): unknown;
  isVisible(value?: boolean): unknown;
}

/** Anything right-clickable/double-clickable in the grid, unified across the four collections. */
export interface HostableObject extends SelectableObject {
  getHost(): HTMLElement[];
  typeName?: string;
  /** The mounted wrapper the core keeps on every floating object (used when `getHost()` throws). */
  element?: HTMLElement;
}

/**
 * Host elements of a floating item, tolerant of the v17+ charts plugin whose `getHost()`
 * throws by contract ("use the legacy-charts plugin"). Those charts still own a mounted
 * `.opensheets-floating-object` wrapper (core `FloatingBase.element`).
 */
export function hostElementsOf(item: HostableObject): HTMLElement[] {
  try {
    return item.getHost();
  } catch {
    return item.element ? [item.element] : [];
  }
}
