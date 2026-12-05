import type { Slicer } from './slicer.ts';
import { slicerLayout, scrollbarThumbOffset } from './paint.ts';

const ICON_RIGHT = 13;

const ICON_SIZE = 16;

const ICON_GAP = 8;

interface HitResult {
  kind:
    | 'item'
    | 'multi'
    | 'clear'
    | 'header'
    | 'body'
    | 'sb-up'
    | 'sb-down'
    | 'sb-thumb';
  index: number;
}

export function hitTest(slicer: Slicer, x: number, y: number): HitResult {
  const items = slicer.getVisibleItems();
  const showHeader = slicer.showHeader() !== false;
  const layout = slicerLayout(
    Number(slicer.width()),
    Number(slicer.height()),
    Number(slicer.itemHeight()),
    Number(slicer.columnCount()),
    items.length,
    showHeader,
  );
  if (showHeader && y <= layout.headerHeight + 3) {
    const width = Number(slicer.width());
    const funnelX = width - ICON_RIGHT - ICON_SIZE;
    const sortX = funnelX - ICON_GAP - ICON_SIZE;
    if (x >= funnelX - 4 && x <= funnelX + 19)
      return { kind: 'clear', index: -1 };
    if (x >= sortX - 4 && x <= sortX + 19) return { kind: 'multi', index: -1 };
    return { kind: 'header', index: -1 };
  }
  const bar = layout.scrollbar;
  if (bar && x >= bar.x && x <= bar.x + bar.width) {
    if (y >= bar.y && y < bar.y + bar.buttonHeight)
      return { kind: 'sb-up', index: -1 };
    if (y > bar.y + bar.height - bar.buttonHeight && y <= bar.y + bar.height)
      return { kind: 'sb-down', index: -1 };
    const offset = scrollbarThumbOffset(
      bar,
      slicer.viewState.first,
      items.length,
      layout.capacity,
    );
    const top = bar.y + bar.buttonHeight + offset;
    if (y >= top && y <= top + bar.thumbHeight)
      return { kind: 'sb-thumb', index: -1 };
  }
  const index = itemIndexAt(slicer, layout, x, y);
  if (index >= 0) return { kind: 'item', index };
  return { kind: 'body', index: -1 };
}

/** Display index of the item under (x, y), or -1. Shared by click and drag-select. */
export function itemIndexAt(
  slicer: Slicer,
  layout: ReturnType<typeof slicerLayout>,
  x: number,
  y: number,
): number {
  for (let visible = 0; visible < layout.capacity; visible++) {
    const rect = layout.button(visible);
    if (
      x >= rect.x - 1 &&
      x <= rect.x + rect.width + 1 &&
      y >= rect.y - 1 &&
      y < rect.y + layout.rowPitch - 1
    ) {
      const index = slicer.viewState.first + visible;
      if (index < slicer.getVisibleItems().length) return index;
      return -1;
    }
  }
  return -1;
}
