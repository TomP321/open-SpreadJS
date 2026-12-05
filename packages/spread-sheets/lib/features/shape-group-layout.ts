import { type TopShape } from './shape-top-level.ts';
import { GroupShape } from './shape-group.ts';
import { type GroupShapeState } from './shape-group-state.ts';
import { groupShapeStatics } from './shape-group-statics.ts';

export function groupShapeIncludeMember(
  receiver: GroupShape,
  member: TopShape,
): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as GroupShapeState;
  if (!state.members.includes(member)) return;
  if (state._layoutW <= 0 || state._layoutH <= 0) {
    state._snapshotFromMembers();
    return;
  }
  const { fx, fy } = state._ratios();
  const box = groupShapeStatics().memberBox(member);
  let minL = Math.min(0, box.x - state._box.x);
  let maxR = Math.max(1, box.x - state._box.x + box.w);
  let minT = Math.min(0, box.y - state._box.y);
  let maxB = Math.max(1, box.y - state._box.y + box.h);
  for (const entry of state._entries.values()) {
    minL = Math.min(minL, entry.dx);
    maxR = Math.max(maxR, entry.dx + entry.w);
    minT = Math.min(minT, entry.dy);
    maxB = Math.max(maxB, entry.dy + entry.h);
  }
  if (minL < 0) for (const entry of state._entries.values()) entry.dx -= minL;
  if (minT < 0) for (const entry of state._entries.values()) entry.dy -= minT;
  state._entries.set(member, {
    dx: (box.x - state._box.x - minL) / fx,
    dy: (box.y - state._box.y - minT) / fy,
    w: box.w / fx,
    h: box.h / fy,
  });
  state._box.x += minL * fx;
  state._box.y += minT * fy;
  state._layoutW = maxR - minL;
  state._layoutH = maxB - minT;
  state._box.width = state._layoutW * fx;
  state._box.height = state._layoutH * fy;
}

export function groupShapeApplyLayout(receiver: GroupShape): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as GroupShapeState;
  const { fx, fy } = state._ratios();
  for (const item of state.members) {
    const entry = state._entries.get(item);
    if (!entry) continue;
    const x = state._box.x + entry.dx * fx;
    const y = state._box.y + entry.dy * fy;
    if (item instanceof GroupShape)
      item._setMappedBox(x, y, entry.w * fx, entry.h * fy);
    else {
      item.x(x);
      item.y(y);
      item.width(Math.max(0, entry.w * fx));
      item.height(Math.max(0, entry.h * fy));
    }
  }
}

export function groupShapeSetMappedBox(
  receiver: GroupShape,
  x: number,
  y: number,
  width: number,
  height: number,
): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as GroupShapeState;
  state._box = { x, y, width, height };
  state._applyLayout();
  state._syncBoxAnchors();
}
