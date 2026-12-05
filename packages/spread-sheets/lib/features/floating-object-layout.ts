import type { WorkbookRenderer } from '../rendering.ts';
import type { FloatingObject } from './floating-object.ts';
import type { FloatingObjectState } from './floating-object-state.ts';

export function layoutFloatingHost(
  receiver: FloatingObject,
  view: WorkbookRenderer,
  layer: HTMLElement,
  zIndex: number,
): void {
  // Internal view of the same receiver; do not cache geometry or copy the state.
  const state = receiver as unknown as FloatingObjectState;
  if (state.element!.parentElement !== layer) layer.append(state.element!);
  const a = state.anchors(),
    rows = state._sheet!._rowLayout(),
    cols = state._sheet!._columnLayout();
  const left = state.dynamicMove()
      ? cols.prefixSum(a.col) + a.dx
      : Number(state.x()),
    top = state.dynamicMove()
      ? rows.prefixSum(a.row) + a.dy
      : Number(state.y());
  const width = state.dynamicSize()
    ? Math.max(0, cols.prefixSum(a.endCol) + a.endDx - left)
    : Number(state.width());
  const height = state.dynamicSize()
    ? Math.max(0, rows.prefixSum(a.endRow) + a.endDy - top)
    : Number(state.height());
  // Report the anchored geometry through the public accessors too (the trial does:
  // after setRowHeight the shape's height() reads back the resized height).
  state.props.x = left;
  state.props.y = top;
  state.props.width = width;
  state.props.height = height;
  Object.assign(state.element!.style, {
    display: state.isVisible() ? '' : 'none',
    left: `${view.headerWidth + (left - (state.fixedPosition() ? 0 : view.scrollX)) * view.zoom}px`,
    top: `${view.headerHeight + (top - (state.fixedPosition() ? 0 : view.scrollY)) * view.zoom}px`,
    width: `${Math.max(1, width) * view.zoom}px`,
    height: `${Math.max(1, height) * view.zoom}px`,
    zIndex: String(zIndex),
  });
  state.element!.classList.toggle('selected', !!state.isSelected());
  state.element!.classList.toggle('resizable', !!state.allowResize());
  state.element!.setAttribute(
    'aria-label',
    String(state.alt() ?? state.name()),
  );
}
