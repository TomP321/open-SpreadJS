import { GroupShape } from './shape-group.ts';
import { type GroupShapeState } from './shape-group-state.ts';

export function groupShapeMoveMembers<T extends GroupShape>(
  receiver: T,
  value: number | string,
  current: number,
  kind: 'x' | 'y' | 'width' | 'height',
): T {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as GroupShapeState;
  const numeric = Number(String(value).replace(/^=/, ''));
  if (!Number.isFinite(numeric)) return receiver;
  const delta = numeric - current;
  if (!delta) return receiver;
  if (kind === 'x') {
    state._box.x += delta;
    for (const item of state.members) item.shift(delta, 0);
  } else if (kind === 'y') {
    state._box.y += delta;
    for (const item of state.members) item.shift(0, delta);
  } else {
    state._box[kind] = Math.max(0, numeric);
    state._applyLayout();
  }
  state._syncBoxAnchors();
  state._sheet?._view()?.schedule();
  return receiver;
}

export function groupShapeShift(
  receiver: GroupShape,
  dx: number,
  dy: number,
): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as GroupShapeState;
  if (!dx && !dy) return;
  state._box.x += dx;
  state._box.y += dy;
  for (const item of state.members) item.shift(dx, dy);
  state._syncBoxAnchors();
}

export function groupShapeSyncBoxAnchors(receiver: GroupShape): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as GroupShapeState;
  const rows = state._sheet?._rowLayout(),
    cols = state._sheet?._columnLayout();
  if (!rows || !cols) return;
  const box = state._box;
  if (box.width <= 0 || box.height <= 0) return;
  const x = box.x,
    y = box.y,
    endX = x + box.width,
    endY = y + box.height;
  const row = rows.indexAtOffset(y),
    col = cols.indexAtOffset(x);
  const endRow = rows.indexAtOffset(endY),
    endCol = cols.indexAtOffset(endX);
  state._setAnchors({
    row,
    col,
    dx: x - cols.prefixSum(col),
    dy: y - rows.prefixSum(row),
    endRow,
    endCol,
    endDx: endX - cols.prefixSum(endCol),
    endDy: endY - rows.prefixSum(endRow),
  });
}
