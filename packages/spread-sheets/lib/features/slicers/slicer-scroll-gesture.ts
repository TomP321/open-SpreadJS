import type { Slicer } from './slicer.ts';
import { slicerLayout } from './paint.ts';
import { clamp } from './types.ts';
import { repaint } from './slicer-view-paint.ts';

/** Scroll the item list so the first visible display index becomes `value`. */
export function setFirst(slicer: Slicer, value: number): void {
  const layout = slicerLayout(
    Number(slicer.width()),
    Number(slicer.height()),
    Number(slicer.itemHeight()),
    Number(slicer.columnCount()),
    0,
    slicer.showHeader() !== false,
  );
  const maxFirst = Math.max(
    0,
    slicer.getVisibleItems().length - layout.capacity,
  );
  const next = clamp(Math.round(value), 0, maxFirst);
  if (next !== slicer.viewState.first) {
    slicer.viewState.first = next;
    repaint(slicer);
  }
}

/** Drag the scrollbar thumb: maps the pointer y back to a scroll offset. */
export function startThumbDrag(slicer: Slicer, event: PointerEvent): void {
  const zoom = slicer._sheet?._view()?.zoom ?? 1;
  const start = event.clientY;
  const startFirst = slicer.viewState.first;
  const layout = slicerLayout(
    Number(slicer.width()),
    Number(slicer.height()),
    Number(slicer.itemHeight()),
    Number(slicer.columnCount()),
    slicer.getVisibleItems().length,
    slicer.showHeader() !== false,
  );
  const bar = layout.scrollbar;
  if (!bar) return;
  const count = slicer.getVisibleItems().length;
  const rail = bar.height - 2 * bar.buttonHeight - bar.thumbHeight;
  const move = (e: PointerEvent): void => {
    const dy = (e.clientY - start) / zoom;
    const perRow =
      count > layout.capacity ? rail / (count - layout.capacity) : rail;
    setFirst(slicer, startFirst + (perRow > 0 ? Math.round(dy / perRow) : 0));
  };
  const up = (): void => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
}
