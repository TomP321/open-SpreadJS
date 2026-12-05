import { ShapeBase } from './shape-base.ts';
import { type ShapeBaseState } from './shape-base-state.ts';
import { shapeBaseStatics } from './shape-base-statics.ts';

export function shapeBaseCaptureAnchors(receiver: ShapeBase): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as ShapeBaseState;
  if (state.bound) return;
  const rows = state.axis('row'),
    cols = state.axis('column');
  state.bound = true;
  if (!rows || !cols) {
    state.publish();
    return;
  }
  const x = Number(state.props.x ?? 0),
    y = Number(state.props.y ?? 0);
  const width = Number(state.props.width ?? 0),
    height = Number(state.props.height ?? 0);
  state.size = { width, height };
  const start = shapeBaseStatics().locate(cols, x),
    end = shapeBaseStatics().locate(cols, x + width);
  const startRow = shapeBaseStatics().locate(rows, y),
    endRow = shapeBaseStatics().locate(rows, y + height);
  state.anchor = {
    row: startRow.index,
    col: start.index,
    rowOffset: startRow.offset,
    colOffset: start.offset,
    endRow: endRow.index,
    endCol: end.index,
    endRowOffset: endRow.offset,
    endColumnOffset: end.offset,
  };
  state.publish();
}
