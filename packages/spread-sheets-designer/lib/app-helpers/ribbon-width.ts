import { useCallback, useSyncExternalStore } from 'react';
import { useDesigner } from '../store.ts';

export function useRibbonWidth(): number {
  const designer = useDesigner();
  const readWidth = useCallback((): number => {
    const hostWidth = designer.host.clientWidth;
    if (typeof hostWidth === 'number' && hostWidth > 0) return hostWidth;
    return typeof window !== 'undefined' ? window.innerWidth : 1440;
  }, [designer]);
  const subscribe = useCallback(
    (notify: () => void) => {
      const observer =
        typeof ResizeObserver !== 'undefined'
          ? new ResizeObserver(notify)
          : null;
      const resizeWindow = typeof window !== 'undefined' ? window : null;
      observer?.observe(designer.host);
      resizeWindow?.addEventListener('resize', notify);
      return () => {
        observer?.disconnect();
        resizeWindow?.removeEventListener('resize', notify);
      };
    },
    [designer],
  );
  return useSyncExternalStore(subscribe, readWidth, readWidth);
}
