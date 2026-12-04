import { ModelShape } from './shape-model.ts';
import { type TopShape } from './shape-top-level.ts';
import { GroupShape } from './shape-group.ts';
import { ShapeCollection } from './shape-collection.ts';
import { type ShapeCollectionState } from './shape-collection-state.ts';

export function shapeCollectionGroup(receiver: ShapeCollection, shapesOrNames: (ModelShape | GroupShape | string)[]): GroupShape {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeCollectionState;
    const members = shapesOrNames
      .map(item => (typeof item === 'string' ? state._any(item) : item))
      .filter((item): item is TopShape => !!item);
    const group = new GroupShape(state.sheet);
    group._own(receiver);
    state.groups.set(String(group.name()), group);
    // Record the ORIGINAL slots first (trial rule: the group lands at the highest member slot
    // minus the members left of it — measured with fresh, shrinking or arbitrary member sets).
    const positions = members.map((member) => state.items.indexOf(member));
    let maxIdx = -1, removed = 0;
    // Splice out right-to-left so the recorded original indices stay valid.
    members.forEach((member, i) => {
      const idx = positions[i];
      if (idx < 0) { const owner = state._ownerOf(member); if (owner && owner !== group) owner._detachMember(member); }
    });
    members.map((member, i) => ({ member, idx: positions[i] }))
      .filter((entry) => entry.idx >= 0)
      .sort((a, b) => b.idx - a.idx)
      .forEach((entry) => { state.items.splice(entry.idx, 1); maxIdx = Math.max(maxIdx, entry.idx); removed++; });
    const at = Math.max(0, Math.min(state.items.length, removed ? maxIdx - (removed - 1) : 0));
    for (const member of members) group._attachMember(member);
    group._snapshotFromMembers(); // trial frame: the member box at grouping time
    state.items.splice(at, 0, group);
    state.sheet?._view()?.schedule();
    return group;
  }

export function shapeCollectionUngroup(receiver: ShapeCollection, groupOrShape: GroupShape | ModelShape | string): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeCollectionState;
    let group: GroupShape | undefined;
    if (typeof groupOrShape === 'string') {
      group = state.groups.get(String(groupOrShape));
      if (!group) { // legacy flat membership (pre-TASK-81 shape JSON loaded mid-session): release by key
        const id = String(groupOrShape);
        for (const item of state.items) if (String(item.groupId() ?? '') === id) item.groupId(null);
        state.sheet?._view()?.schedule();
        return;
      }
    } else if (groupOrShape instanceof GroupShape) group = groupOrShape;
    else {
      const id = String(groupOrShape.groupId() ?? '');
      group = id ? state.groups.get(id) : undefined;
    }
    if (!group || !state.groups.has(String(group.name()))) return;
    let at = state.items.indexOf(group);
    if (at < 0) {
      const owner = state._ownerOf(group);
      if (owner) { owner._detachMember(group); at = Math.max(0, state.items.indexOf(owner) + 1); }
    }
    if (at >= 0) state.items.splice(at, 1);
    const members = group._memberList().slice();
    for (const member of members) {
      group._detachMember(member);
      state.items.splice(Math.min(at, state.items.length), 0, member);
      at++;
    }
    state.groups.delete(String(group.name()));
    group._dispose(); // the retired handle's host leaves the layer
    state.sheet?._view()?.schedule();
  }
