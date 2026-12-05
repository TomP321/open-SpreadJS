import { Shape } from './shape-handle.ts';
import { ShapeCollection } from './shape-collection.ts';
import { type ShapeCollectionState } from './shape-collection-state.ts';

export function shapeCollectionHitTest(
  receiver: ShapeCollection,
  x: number,
  y: number,
): Shape | undefined {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeCollectionState;
  for (let i = state.items.length - 1; i >= 0; i--) {
    const item = state.items[i];
    if (!item.isVisible()) continue;
    const left = Number(item.x()),
      top = Number(item.y());
    // The public hitTest return is Shape even when a group or another handle was hit.
    if (
      x >= left &&
      x <= left + Number(item.width()) &&
      y >= top &&
      y <= top + Number(item.height())
    )
      return item as Shape;
  }
  return undefined;
}

export function shapeCollectionGetUsedRange(
  receiver: ShapeCollection,
): { x: number; y: number; width: number; height: number } | null {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeCollectionState;
  if (!state.items.length) return null;
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const item of state.items) {
    x0 = Math.min(x0, Number(item.x()));
    y0 = Math.min(y0, Number(item.y()));
    x1 = Math.max(x1, Number(item.x()) + Number(item.width()));
    y1 = Math.max(y1, Number(item.y()) + Number(item.height()));
  }
  return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
}
