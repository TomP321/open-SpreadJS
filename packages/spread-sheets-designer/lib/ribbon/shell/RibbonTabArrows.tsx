import { useRef, type FC } from 'react';
import { scrollTabRow, watchTabRow } from './tab-row-scroll.ts';

/** The two scroll arrows of an overflowing tab row (the reference scrolls the row instead of listing hidden tabs). */
export const RibbonTabArrows: FC = () => {
  const stop = useRef<(() => void) | null>(null);
  // A new callback per commit: the previous watcher is released before the next one starts.
  const attach = (element: HTMLElement | null): void => {
    stop.current?.();
    stop.current = null;
    const nav = element?.closest('.ant-tabs-nav');
    if (nav) stop.current = watchTabRow(nav);
  };
  const handle =
    (direction: 1 | -1) =>
    (event: { currentTarget: HTMLElement }): void => {
      const nav = event.currentTarget.closest('.ant-tabs-nav');
      if (nav) scrollTabRow(nav, direction);
    };
  return (
    <span ref={attach} className="gc-designer-ribbon-scrollbar-arrows">
      <span
        role="button"
        aria-label="Scroll tabs left"
        className="gc-designer-ribbon-scrollbar-arrow gc-designer-ribbon-scrollbar-arrow-l"
        onClick={handle(-1)}
      />
      <span
        role="button"
        aria-label="Scroll tabs right"
        className="gc-designer-ribbon-scrollbar-arrow gc-designer-ribbon-scrollbar-arrow-r"
        onClick={handle(1)}
      />
    </span>
  );
};
