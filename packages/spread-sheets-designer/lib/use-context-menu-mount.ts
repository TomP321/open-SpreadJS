import { useCallback, useRef } from 'react';
import { useDesigner } from './store.ts';
import { placeMenu, BOTTOM_RESERVE } from './menu-placement.ts';

export function useContextMenuMount(handleKey: (event: KeyboardEvent) => void) {
  const d = useDesigner();
  const menu = d.contextMenu!;
  const keyHandler = useRef(handleKey);
  keyHandler.current = handleKey;
  const cleanup = useRef<() => void>(() => undefined);
  // Keep workbook focus and intercept its navigation keys while the contextual menu is present.
  const mountMenu = useCallback((element: HTMLDivElement | null): void => {
    cleanup.current();
    if (!element) return;
    const updatePosition = (): void => {
      const host = d.host.getBoundingClientRect();
      const bounds = { innerWidth: window.innerWidth, innerHeight: window.innerHeight, minTop: d.sheetHost.getBoundingClientRect().top };
      const list = element.querySelector<HTMLElement>('.os-context-menu-list');
      if (list) list.style.maxHeight = `${Math.max(0, bounds.innerHeight - bounds.minTop - BOTTOM_RESERVE)}px`;
      const place = placeMenu(menu.x, menu.y, element.offsetWidth, element.offsetHeight, bounds);
      element.style.left = `${place.left - host.left}px`;
      element.style.top = `${place.top - host.top}px`;
    };
    updatePosition();
    // Font and control tokens can resize an open menu; keep its pointer anchor clamped.
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updatePosition) : null;
    observer?.observe(element);
    const onDown = (event: PointerEvent): void => {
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
    const onKey = (event: KeyboardEvent): void => keyHandler.current(event);
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('keydown', onKey, true);
    cleanup.current = () => {
      observer?.disconnect();
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [d, menu.x, menu.y, menu.kind]);
  return mountMenu;
}
