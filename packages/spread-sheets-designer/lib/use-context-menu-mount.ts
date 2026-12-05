import { useCallback, useRef } from 'react';
import { useDesigner } from './store.ts';
import type { ContextMenuState } from './designer-api.ts';
import { placeMenu, BOTTOM_RESERVE } from './menu-placement.ts';
import { placeFlyouts } from './context-flyout-placement.ts';

export function useContextMenuMount(
  menu: ContextMenuState,
  handleKey: (event: KeyboardEvent) => void,
) {
  const d = useDesigner();
  const keyHandler = useRef(handleKey);
  keyHandler.current = handleKey;
  const cleanup = useRef<() => void>(() => undefined);
  // Keep workbook focus and intercept its navigation keys while the contextual menu is present.
  const mountMenu = useCallback(
    (element: HTMLDivElement | null): void => {
      cleanup.current();
      if (!element) return;
      const updatePosition = (): void => {
        const host = d.host.getBoundingClientRect();
        const bounds = {
          innerWidth: window.innerWidth,
          innerHeight: window.innerHeight,
          minTop: d.sheetHost.getBoundingClientRect().top,
        };
        const list = element.querySelector<HTMLElement>(
          '.os-context-menu-list',
        );
        if (list)
          list.style.maxHeight = `${Math.max(0, bounds.innerHeight - bounds.minTop - BOTTOM_RESERVE)}px`;
        const place = placeMenu(
          menu.x,
          menu.y,
          element.offsetWidth,
          element.offsetHeight,
          bounds,
        );
        element.style.left = `${place.left - host.left}px`;
        element.style.top = `${place.top - host.top}px`;
      };
      updatePosition();
      // Submenu popups are positioned by the menu library; keep them inside the window like the main menu.
      const place = (): void =>
        placeFlyouts(element, {
          width: window.innerWidth,
          height: window.innerHeight,
        });
      // A second pass after the frame: the popup can still grow when its content settles.
      const flyouts = new MutationObserver(() => {
        place();
        requestAnimationFrame(place);
      });
      flyouts.observe(element, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['style'],
      });
      // Font and control tokens can resize an open menu; keep its pointer anchor clamped.
      const observer =
        typeof ResizeObserver !== 'undefined'
          ? new ResizeObserver(updatePosition)
          : null;
      observer?.observe(element);
      const handlePointerDown = (event: PointerEvent): void => {
        const target = event.target;
        if (!(target instanceof Element) || element.contains(target)) return;
        d.contextMenu = null;
        d.invalidate();
        const workbookHost = d.getWorkbook().getHost();
        if (event.button === 0 && workbookHost?.contains(target)) {
          event.stopPropagation();
          event.preventDefault();
        }
      };
      const handleKeyDown = (event: KeyboardEvent): void =>
        keyHandler.current(event);
      document.addEventListener('pointerdown', handlePointerDown, true);
      document.addEventListener('keydown', handleKeyDown, true);
      cleanup.current = () => {
        observer?.disconnect();
        flyouts.disconnect();
        document.removeEventListener('pointerdown', handlePointerDown, true);
        document.removeEventListener('keydown', handleKeyDown, true);
      };
    },
    [d, menu.x, menu.y, menu.kind],
  );
  return mountMenu;
}
