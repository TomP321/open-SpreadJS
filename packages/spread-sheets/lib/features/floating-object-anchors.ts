import { FloatingObject } from './floating-object.ts';
import { type FloatingObjectState } from './floating-object-state.ts';

export function floatingObjectAnchors(
  receiver: FloatingObject,
): ReturnType<FloatingObject['_anchors']> {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as FloatingObjectState;
  const rows = state._sheet?._rowLayout(),
    cols = state._sheet?._columnLayout();
  if (!state.origin) {
    const x = Number(state.x()),
      y = Number(state.y()),
      endX = x + Number(state.width()),
      endY = y + Number(state.height());
    // TASK 139 (battery `g3.shape_resize_cmd`, official `endRow 199/endRowOffset 20`,
    // `endColumn 19/endColumnOffset 62`): with a NaN extent the trial clamps the end anchor to
    // the LAST cell of the layout carrying the full size of that cell as offset.
    const endAnchor = (
      v: number,
      layout:
        | {
            indexAtOffset(v: number): number;
            prefixSum(end: number): number;
            count: number;
          }
        | undefined,
      step: number,
    ): [number, number] => {
      if (Number.isFinite(v)) {
        const index = layout?.indexAtOffset(v) ?? Math.floor(v / step);
        return [index, v - (layout?.prefixSum(index) ?? index * step)];
      }
      const last = Math.max(0, (layout?.count ?? 1) - 1);
      return [
        last,
        (layout?.prefixSum(last + 1) ?? last * step + step) -
          (layout?.prefixSum(last) ?? last * step),
      ];
    };
    const row = rows?.indexAtOffset(y) ?? Math.floor(y / 20),
      col = cols?.indexAtOffset(x) ?? Math.floor(x / 62);
    const [endRow, endDy] = endAnchor(endY, rows, 20),
      [endCol, endDx] = endAnchor(endX, cols, 62);
    state.origin = {
      row,
      col,
      dx: x - (cols?.prefixSum(col) ?? col * 62),
      dy: y - (rows?.prefixSum(row) ?? row * 20),
      endRow,
      endCol,
      endDx,
      endDy,
    };
  }
  return state.origin;
}
