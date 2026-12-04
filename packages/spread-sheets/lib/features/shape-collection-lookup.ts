import { type TopShape } from './shape-top-level.ts';
import { GroupShape } from './shape-group.ts';
import { ShapeCollection } from './shape-collection.ts';
import { type ShapeCollectionState } from './shape-collection-state.ts';

export function shapeCollectionAny(receiver: ShapeCollection, name: string): TopShape | undefined {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeCollectionState;
    const key = String(name);
    const top = state._top(key);
    if (top) return top;
    for (const group of state.groups.values()) {
      if (String(group.name()) === key) return group;
      const found = group.find(key);
      if (found) return found as TopShape;
    }
    return undefined;
  }

export function shapeCollectionOwnerOf(receiver: ShapeCollection, item: TopShape): GroupShape | undefined {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeCollectionState;
    const id = String(item.groupId() ?? '');
    const direct = id ? state.groups.get(id) : undefined;
    if (direct && direct._memberList().includes(item)) return direct;
    for (const group of state.groups.values()) if (group._memberList().includes(item)) return group;
    return undefined;
  }

export function shapeCollectionMoveZ(receiver: ShapeCollection, name: string, delta: number): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeCollectionState;
    const item = state._top(name);
    if (!item) return;
    const index = state.items.indexOf(item);
    const next = Math.max(0, Math.min(state.items.length - 1, index + delta));
    if (next === index) return;
    state.items.splice(index, 1);
    state.items.splice(next, 0, item);
    state.sheet?._view()?.schedule();
  }
