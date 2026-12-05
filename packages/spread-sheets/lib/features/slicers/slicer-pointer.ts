import type { Slicer } from './slicer.ts';
import { selectOnly, startGeometryDrag } from './slicer-geometry-gesture.ts';
import { hitTest } from './slicer-hit-test.ts';
import { handleItemClick } from './slicer-item-click.ts';
import { setFirst, startThumbDrag } from './slicer-scroll-gesture.ts';
import { repaint } from './slicer-view-paint.ts';

export function attachPointerHandlers(slicer: Slicer, root: HTMLElement): void {
  root.addEventListener('pointerdown', (event) => {
    if (event.button === 2) {
      selectOnly(slicer);
      return;
    }
    if (event.button !== 0) return;
    const zoom = slicer._sheet?._view()?.zoom ?? 1;
    const rect = root.getBoundingClientRect();
    const x = (event.clientX - rect.left) / zoom;
    const y = (event.clientY - rect.top) / zoom;
    // Pointer events originate from the slicer DOM, including its resize handles.
    const handle = (event.target as HTMLElement).dataset?.direction;
    if (handle && slicer.allowResize() && !slicer.disableResizingAndMoving()) {
      event.stopPropagation();
      startGeometryDrag(slicer, event, handle);
      return;
    }
    const hit = hitTest(slicer, x, y);
    event.stopPropagation();
    switch (hit.kind) {
      case 'item':
        handleItemClick(slicer, hit.index, event);
        break;
      case 'clear':
        slicer.slicerData?.doUnfilter(slicer.columnName());
        break;
      case 'multi':
        slicer.multiSelect(!slicer.multiSelect());
        break;
      case 'header':
        if (slicer.allowMove() && !slicer.disableResizingAndMoving()) {
          selectOnly(slicer);
          startGeometryDrag(slicer, event, 'move');
        }
        break;
      case 'body':
        selectOnly(slicer);
        break;
      case 'sb-up':
      case 'sb-down':
        setFirst(
          slicer,
          slicer.viewState.first + (hit.kind === 'sb-down' ? 1 : -1),
        );
        break;
      case 'sb-thumb':
        startThumbDrag(slicer, event);
        break;
    }
    repaint(slicer);
  });
  // Trial: the mouse wheel over a slicer is NOT consumed — it scrolls the sheet
  // behind (item lists scroll only via the scrollbar buttons/thumb).
  root.addEventListener('pointermove', (event) => {
    if (event.buttons !== 0) return;
    const zoom = slicer._sheet?._view()?.zoom ?? 1;
    const rect = root.getBoundingClientRect();
    const hit = hitTest(
      slicer,
      (event.clientX - rect.left) / zoom,
      (event.clientY - rect.top) / zoom,
    );
    const state = slicer.viewState;
    const hoverItem = hit.kind === 'item' ? hit.index : -1;
    const hoverIcon =
      hit.kind === 'clear' || hit.kind === 'multi' ? hit.kind : 'none';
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
  root.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') slicer.isSelected(false);
  });
}
