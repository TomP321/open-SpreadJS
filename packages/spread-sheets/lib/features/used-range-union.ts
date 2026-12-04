import { Range } from '../primitives.ts';

export interface Box {
  row: number;
  col: number;
  rowCount: number;
  colCount: number;
}

/** Union of boxes; a `-1` (whole-axis) extent propagates like the trial's. */
export function union(boxes: Box[]): Range | null {
  if (!boxes.length) return null;
  let row = Infinity,
    col = Infinity,
    bottom = -Infinity,
    right = -Infinity,
    wholeRows = false,
    wholeColumns = false;
  for (const box of boxes) {
    row = Math.min(row, box.row);
    col = Math.min(col, box.col);
    if (box.rowCount < 0) wholeRows = true;
    else bottom = Math.max(bottom, box.row + box.rowCount - 1);
    if (box.colCount < 0) wholeColumns = true;
    else right = Math.max(right, box.col + box.colCount - 1);
  }
  return new Range(
    row,
    col,
    wholeRows ? -1 : bottom - row + 1,
    wholeColumns ? -1 : right - col + 1,
  );
}
