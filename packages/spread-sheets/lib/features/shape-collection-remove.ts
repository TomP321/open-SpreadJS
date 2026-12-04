import { GroupShape } from './shape-group.ts';
import { ShapeCollection } from './shape-collection.ts';
import { type ShapeCollectionState } from './shape-collection-state.ts';

export function shapeCollectionRemove(receiver: ShapeCollection, name: string): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeCollectionState;
    const item = state._any(name);
    if (!item) return;
    const top = state.items.indexOf(item);
    if (top >= 0) state.items.splice(top, 1);
    else state._ownerOf(item)?._detachMember(item);
    if (item instanceof GroupShape) {
      // Trial rule: deleting a group deletes its members too (GroupShape doc: unified delete).
      state.groups.delete(String(item.name()));
      const walk = (group: GroupShape): void => {
        for (const member of group._memberList()) {
          if (member instanceof GroupShape) { state.groups.delete(String(member.name())); walk(member); }
          member._dispose();
        }
      };
      walk(item);
    }
    item._dispose();
    state.sheet?._view()?.schedule();
  }

export function shapeCollectionClear(receiver: ShapeCollection): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeCollectionState;
    state.items.forEach(item => item._dispose());
    for (const group of state.groups.values()) for (const member of group._memberList()) member._dispose();
    state.items = [];
    state.groups.clear();
    state.sheet?._view()?.schedule();
  }
