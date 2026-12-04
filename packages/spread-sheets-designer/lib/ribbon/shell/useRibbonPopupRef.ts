import { useCallback, useRef, type RefCallback } from 'react';
import { useDesigner } from '../../store.ts';
import type { RibbonMenuState } from '../../designer-api.ts';
import { dismissRibbonMenu } from '../menu-dismissal.ts';

/** Measure the committed surface and bind dismissal for the leaf of the open popup chain. */
export function useRibbonPopupRef(menu: RibbonMenuState, isLeaf: boolean): RefCallback<HTMLDivElement> {
  const designer = useDesigner();
  const cleanup = useRef<(() => void) | null>(null);
  return useCallback((element) => {
    cleanup.current?.();
    cleanup.current = null;
    if (!element) return;

    const rect = element.getBoundingClientRect();
    const host = designer.host.getBoundingClientRect();
    const overflow = rect.right - (host.right - 6);
    if (overflow > 0.5)
      element.style.left = `${parseFloat(element.style.left) - overflow}px`;

    if (!isLeaf) return;
    // Capture pointerdown even when the grid cancels it and suppresses mousedown.
    const close = (event: PointerEvent): void =>
      // Pointer targets in the ribbon and grid are DOM elements (including SVG icon descendants).
      dismissRibbonMenu(designer, menu, event.target as HTMLElement);
    const key = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        designer.openMenu = null;
        designer.invalidate();
      }
    };
    document.addEventListener('pointerdown', close, true);
    document.addEventListener('keydown', key);
    cleanup.current = () => {
      document.removeEventListener('pointerdown', close, true);
      document.removeEventListener('keydown', key);
    };
  }, [designer, menu, isLeaf]);
}
