import { type AxisLayout } from '../structures.ts';
import { GEOM_KEYS } from './shape-formula-paths.ts';
import { ShapeBase } from './shape-base.ts';
import { type ShapeBaseState } from './shape-base-state.ts';
import { shapeBaseStatics } from './shape-base-statics.ts';

export function shapeBaseSpan(
  receiver: ShapeBase,
  kind: 'width' | 'height',
): number | undefined {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeBaseState;
  const rows = state.axis('row'),
    cols = state.axis('column');
  // The stored geometry is read raw when no axis is bound (no new numeric coercion).
  if (!rows || !cols) return state.props[kind] as number | undefined;
  const a = state.anchor;
  const start =
    kind === 'width'
      ? shapeBaseStatics().side(cols, a.col, a.colOffset)
      : shapeBaseStatics().side(rows, a.row, a.rowOffset);
  const end =
    kind === 'width'
      ? shapeBaseStatics().side(cols, a.endCol, a.endColumnOffset)
      : shapeBaseStatics().side(rows, a.endRow, a.endRowOffset);
  // The stored size is the raw numeric fallback when an anchor cannot be resolved.
  if (start === undefined || end === undefined)
    return state.props[kind] as number | undefined;
  const raw = kind === 'width' ? state.size.width : state.size.height;
  // A negative size was set directly; a size that does not follow the cells stays as stored.
  if (raw < 0 || state.dynamicSize() === false) return raw;
  return Math.max(0, end - start);
}

export function shapeBasePosition(
  receiver: ShapeBase,
  kind: 'x' | 'y',
): number | undefined {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeBaseState;
  const rows = state.axis('row'),
    cols = state.axis('column');
  // The stored geometry is read raw when no axis is bound (no new numeric coercion).
  if (!rows || !cols) return state.props[kind] as number | undefined;
  const a = state.anchor;
  return kind === 'x'
    ? shapeBaseStatics().side(cols, a.col, a.colOffset)
    : shapeBaseStatics().side(rows, a.row, a.rowOffset);
}

export function shapeBasePublish(receiver: ShapeBase): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeBaseState;
  for (const key of GEOM_KEYS) {
    const value =
      key === 'width' || key === 'height'
        ? state.span(key)
        : state.position(key);
    if (value !== undefined) state.props[key] = value;
  }
  const a = state.anchor;
  const rows = state.axis('row'),
    cols = state.axis('column');
  const cap = (
    index: number,
    offset: number,
    axis: AxisLayout | undefined,
  ): number =>
    axis && index >= 0 && index < axis.count
      ? Math.min(offset, axis.getSize(Math.max(0, index)))
      : offset;
  state._setAnchors({
    row: a.row,
    col: a.col,
    dx: cap(a.col, a.colOffset, cols),
    dy: cap(a.row, a.rowOffset, rows),
    endRow: a.endRow,
    endCol: a.endCol,
    endDx: cap(a.endCol, a.endColumnOffset, cols),
    endDy: cap(a.endRow, a.endRowOffset, rows),
  });
}
