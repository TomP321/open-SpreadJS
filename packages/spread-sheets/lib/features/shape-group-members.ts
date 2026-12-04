import { ModelShape } from './shape-model.ts';
import { Shape } from './shape-handle.ts';
import { type TopShape } from './shape-top-level.ts';
import { GroupShape } from './shape-group.ts';
import { type GroupShapeState } from './shape-group-state.ts';

export function groupShapeAdd(receiver: GroupShape, shape: ModelShape | GroupShape): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as GroupShapeState;
    const member = shape;
    if (state.members.includes(member)) return;
    state.collection?._adoptInto(receiver, member);
    state._attachMember(member);
    state._includeMember(member); // trial: the group frame extends to cover the added member
    state._changed();
  }

export function groupShapeRemove(receiver: GroupShape, shape: ModelShape | GroupShape): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as GroupShapeState;
    const member = shape;
    if (state.collection) state.collection.remove(String(member.name())); // the collection detaches + disposes (trial drop rule)
    else state._detachMember(member);
    state._changed();
  }

export function groupShapeFind(receiver: GroupShape, name: string): Shape | undefined {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as GroupShapeState;
    const key = String(name);
    for (const item of state.members) {
      if (String(item.name()) === key) return item as Shape;
      if (item instanceof GroupShape) {
        const found = item.find(key);
        if (found) return found;
      }
    }
    return undefined;
  }

export function groupShapeZIndex(receiver: GroupShape, shapeName: string, zIndex?: number): number | void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as GroupShapeState;
    const index = state.members.findIndex(item => String(item.name()) === String(shapeName));
    if (index < 0) return -1;
    if (zIndex === undefined) return index;
    const target = Math.max(0, Math.min(state.members.length - 1, Number(zIndex)));
    const [item] = state.members.splice(index, 1);
    state.members.splice(target, 0, item);
    state._changed();
  }

export function groupShapeRotate(receiver: GroupShape, value?: number | string): number | void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as GroupShapeState;
    if (value === undefined) return Number(state.members[0]?.rotation() ?? 0);
    const numeric = typeof value === 'string' ? Number(value.replace(/^=/, '')) : Number(value);
    for (const item of state.members) item.rotation(numeric);
    state._sheet?._view()?.schedule();
  }

export function groupShapeBounds(receiver: GroupShape): { x: number; y: number; width: number; height: number } | undefined {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as GroupShapeState;
    if (!state.members.length) return undefined;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const item of state.members) {
      const left = Number(item.x()) || 0, top = Number(item.y()) || 0;
      x0 = Math.min(x0, left); y0 = Math.min(y0, top);
      x1 = Math.max(x1, left + (Number(item.width()) || 0)); y1 = Math.max(y1, top + (Number(item.height()) || 0));
    }
    return { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
  }

export function groupShapeExtreme(receiver: GroupShape, pick: 'start' | 'end'): TopShape | undefined {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as GroupShapeState;
    if (!state.members.length) return undefined;
    const value = (item: TopShape): number => Number(pick === 'start' ? item.startRow() : item.endRow());
    return state.members.reduce((best, item) => (value(item) < value(best) ? item : pick === 'start' ? best : item));
  }

export function groupShapeSide(receiver: GroupShape, pick: 'start' | 'end', name: 'Row' | 'Column' | 'RowOffset' | 'ColumnOffset'): number | undefined {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as GroupShapeState;
    const member = state.extreme(pick);
    if (!member) return undefined;
    const start = pick === 'start';
    const value = name === 'Row' ? (start ? member.startRow() : member.endRow())
      : name === 'Column' ? (start ? member.startColumn() : member.endColumn())
      : name === 'RowOffset' ? (start ? member.startRowOffset() : member.endRowOffset())
      : (start ? member.startColumnOffset() : member.endColumnOffset());
    return Number(value);
  }
