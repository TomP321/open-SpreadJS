import { GroupShape } from './shape-group.ts';
import { type GroupShapeState } from './shape-group-state.ts';
import { groupShapeStatics } from './shape-group-statics.ts';

export function groupShapeSnapshotFromMembers(
  receiver: GroupShape,
  loaded?: { x: number; y: number; width: number; height: number },
): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as GroupShapeState;
  if (!state.members.length) {
    state._entries.clear();
    state._layoutW = 0;
    state._layoutH = 0;
    if (loaded) {
      state._box = { ...loaded };
      state._layoutW = Math.max(0, loaded.width);
      state._layoutH = Math.max(0, loaded.height);
    } else state._box = { x: -1, y: -1, width: -1, height: -1 };
    return;
  }
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const item of state.members) {
    const box = groupShapeStatics().memberBox(item);
    x0 = Math.min(x0, box.x);
    y0 = Math.min(y0, box.y);
    x1 = Math.max(x1, box.x + box.w);
    y1 = Math.max(y1, box.y + box.h);
    state._entries.set(item, {
      dx: box.x - x0,
      dy: box.y - y0,
      w: box.w,
      h: box.h,
    });
  }
  // Re-anchor the relative entries when the span origin moved (nested groups included).
  for (const [item, entry] of state._entries) {
    const box = groupShapeStatics().memberBox(item);
    entry.dx = box.x - x0;
    entry.dy = box.y - y0;
    entry.w = box.w;
    entry.h = box.h;
  }
  state._layoutW = x1 - x0;
  state._layoutH = y1 - y0;
  state._box = loaded
    ? { ...loaded }
    : { x: x0, y: y0, width: state._layoutW, height: state._layoutH };
}

export function groupShapeRatios(receiver: GroupShape): {
  fx: number;
  fy: number;
} {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as GroupShapeState;
  const fx = state._layoutW > 0 ? state._box.width / state._layoutW : 1;
  const fy = state._layoutH > 0 ? state._box.height / state._layoutH : 1;
  return { fx, fy };
}
