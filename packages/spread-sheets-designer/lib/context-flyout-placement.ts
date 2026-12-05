import { BOTTOM_RESERVE } from './menu-placement.ts';

/**
 * Keeps the open submenu popup of a context menu inside the window. The reference opens it beside its
 * row (top edge one pixel above the row), pins it so its bottom stays `BOTTOM_RESERVE` above the window
 * bottom and flips it to the left of the parent when it would leave the window on the right.
 */
export function placeFlyouts(
  surface: HTMLElement,
  windowSize: { width: number; height: number },
): void {
  const surfaceRect = surface.getBoundingClientRect();
  for (const popup of surface.querySelectorAll<HTMLElement>(
    '.ant-menu-submenu-popup',
  )) {
    const rect = popup.getBoundingClientRect();
    if (rect.width === 0) continue;
    // The menu library flips a popup that does not fit; the reference keeps it level with its row
    // (one pixel above it) and only pulls it up as far as the bottom reserve requires.
    const row = surface.querySelector<HTMLElement>(
      '.ant-menu-submenu-open > .ant-menu-submenu-title, .ant-menu-submenu-active > .ant-menu-submenu-title',
    );
    const rowTop = row ? row.getBoundingClientRect().top : rect.top + 1;
    const top = Math.min(
      rowTop - 1,
      windowSize.height - BOTTOM_RESERVE - rect.height,
    );
    // A popup that would leave the window on the right opens on the left of the menu instead.
    const left =
      rect.right > windowSize.width ? surfaceRect.left - rect.width : rect.left;
    // Offsets are relative to the padding box of the surface (inside its border); whole pixels, like the reference.
    const nextTop = `${Math.round(top) - surfaceRect.top - surface.clientTop}px`;
    const nextLeft = `${Math.round(left) - surfaceRect.left - surface.clientLeft}px`;
    if (Math.abs(top - rect.top) > 0.5 && popup.style.top !== nextTop)
      popup.style.top = nextTop;
    if (Math.abs(left - rect.left) > 0.5 && popup.style.left !== nextLeft)
      popup.style.left = nextLeft;
  }
}
