import type { Slicer } from './slicer.ts';
import { selectOnly, startGeometryDrag } from './slicer-geometry-gesture.ts';
import { hitTest } from './slicer-hit-test.ts';
import { handleItemClick } from './slicer-item-click.ts';
import { setFirst, startThumbDrag } from './slicer-scroll-gesture.ts';
import { repaint } from './slicer-view-paint.ts';

export function attachPointerHandlers(slicer: Slicer, root: HTMLElement): void {
  root.addEventListener('pointerdown', event => {
    if (event.button === 2) { selectOnly(slicer); return; }
    if (event.button !== 0) return;
    const zoom = slicer._sheet?._view()?.zoom ?? 1;
    const rect = root.getBoundingClientRect();
    const x = (event.clientX - rect.left) / zoom;
    const y = (event.clientY - rect.top) / zoom;
    const handle = (event.target as HTMLElement).dataset?.direction as string | undefined;
    if (handle && slicer.allowResize() && !slicer.disableResizingAndMoving()) {
      event.stopPropagation();
      startGeometryDrag(slicer, event, handle);
      return;
    }
    const hit = hitTest(slicer, x, y);
    event.stopPropagation();
    if (hit.kind === 'item') {
      handleItemClick(slicer, hit.index, event);
    } else if (hit.kind === 'clear') {
      slicer.slicerData?.doUnfilter(slicer.columnName());
    } else if (hit.kind === 'multi') {
      slicer.multiSelect(!slicer.multiSelect());
    } else if (hit.kind === 'header' && slicer.allowMove() && !slicer.disableResizingAndMoving()) {
      selectOnly(slicer);
      startGeometryDrag(slicer, event, 'move');
    } else if (hit.kind === 'body') {
      selectOnly(slicer);
    } else if (hit.kind === 'sb-up' || hit.kind === 'sb-down') {
      setFirst(slicer, slicer.viewState.first + (hit.kind === 'sb-down' ? 1 : -1));
    } else if (hit.kind === 'sb-thumb') {
      startThumbDrag(slicer, event);
    }
    repaint(slicer);
  });
  // Trial: the mouse wheel over a slicer is NOT consumed — it scrolls the sheet
  // behind (item lists scroll only via the scrollbar buttons/thumb).
  root.addEventListener('pointermove', event => {
    if (event.buttons !== 0) return;
    const zoom = slicer._sheet?._view()?.zoom ?? 1;
    const rect = root.getBoundingClientRect();
    const hit = hitTest(slicer, (event.clientX - rect.left) / zoom, (event.clientY - rect.top) / zoom);
    const state = slicer.viewState;
    const hoverItem = hit.kind === 'item' ? hit.index : -1;
    const hoverIcon = hit.kind === 'clear' ? 'clear' : hit.kind === 'multi' ? 'multi' : 'none';
    if (hoverItem !== state.hoverItem || hoverIcon !== state.hoverIcon) {
      state.hoverItem = hoverItem;
      state.hoverIcon = hoverIcon;
      repaint(slicer);
    }
  });
  root.addEventListener('pointerleave', () => {
    const state = slicer.viewState;
    if (state.hoverItem !== -1 || state.hoverIcon !== 'none') {
      state.hoverItem = -1;
      state.hoverIcon = 'none';
      repaint(slicer);
    }
  });
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape') slicer.isSelected(false);
  });
}
