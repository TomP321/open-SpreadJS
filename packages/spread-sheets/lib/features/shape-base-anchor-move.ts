import { ShapeBase } from './shape-base.ts';
import { type ShapeBaseState } from './shape-base-state.ts';
import { shapeBaseStatics } from './shape-base-statics.ts';

export function shapeBaseMoveStart<T extends ShapeBase>(
  receiver: T,
  kind: 'row' | 'column',
  index: number,
  offset: number,
): T {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeBaseState;
  const a = { ...state.anchor };
  if (kind === 'row') {
    a.row = index;
    a.rowOffset = offset;
  } else {
    a.col = index;
    a.colOffset = offset;
  }
  state.anchor = a;
  const axis = state.axis(kind);
  if (axis) {
    const start = shapeBaseStatics().side(
      axis,
      kind === 'row' ? a.row : a.col,
      kind === 'row' ? a.rowOffset : a.colOffset,
    );
    const size = kind === 'row' ? state.size.height : state.size.width;
    if (start !== undefined) {
      const far = shapeBaseStatics().locate(axis, start + size);
      if (kind === 'row') {
        a.endRow = far.index;
        a.endRowOffset = far.offset;
      } else {
        a.endCol = far.index;
        a.endColumnOffset = far.offset;
      }
    }
  }
  state.publish();
  state._sheet?._view()?.schedule();
  return receiver;
}

export function shapeBaseMoveEnd<T extends ShapeBase>(
  receiver: T,
  kind: 'row' | 'column',
  index: number,
  offset: number,
): T {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeBaseState;
  const a = { ...state.anchor };
  if (kind === 'row') {
    a.endRow = index;
    a.endRowOffset = offset;
  } else {
    a.endCol = index;
    a.endColumnOffset = offset;
  }
  state.anchor = a;
  const axis = state.axis(kind);
  if (axis) {
    const start = shapeBaseStatics().side(
      axis,
      kind === 'row' ? a.row : a.col,
      kind === 'row' ? a.rowOffset : a.colOffset,
    );
    const end = shapeBaseStatics().side(
      axis,
      kind === 'row' ? a.endRow : a.endCol,
      kind === 'row' ? a.endRowOffset : a.endColumnOffset,
    );
    if (start !== undefined && end !== undefined) {
      const spanValue = Math.max(0, end - start);
      if (kind === 'row') state.size.height = spanValue;
      else state.size.width = spanValue;
    }
  }
  state.publish();
  state._sheet?._view()?.schedule();
  return receiver;
}

export function shapeBaseRederiveEnd(
  receiver: ShapeBase,
  kind: 'row' | 'column',
): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeBaseState;
  const axis = state.axis(kind);
  if (!axis) return;
  const a = state.anchor;
  const start = shapeBaseStatics().side(
    axis,
    kind === 'row' ? a.row : a.col,
    kind === 'row' ? a.rowOffset : a.colOffset,
  );
  const size = kind === 'row' ? state.size.height : state.size.width;
  if (start === undefined) return;
  const far = shapeBaseStatics().locate(axis, start + size);
  if (kind === 'row') {
    a.endRow = far.index;
    a.endRowOffset = far.offset;
  } else {
    a.endCol = far.index;
    a.endColumnOffset = far.offset;
  }
  state.publish();
}

export function shapeBaseSetStartPx(
  receiver: ShapeBase,
  kind: 'row' | 'column',
  px: number,
): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeBaseState;
  const axis = state.axis(kind);
  if (!axis) {
    state.props[kind === 'row' ? 'y' : 'x'] = px;
    state.publish();
    return;
  }
  const at = shapeBaseStatics().locate(axis, px);
  state.moveStart(kind, at.index, at.offset);
}
