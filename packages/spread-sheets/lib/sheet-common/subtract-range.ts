import { Range } from '../primitives.ts';

/** Subtracts a rectangle from another, returning up to four remaining rectangles. */
export function subtractRange(source: Range, cut: Range): Range[] {
  const sx1 = source.row,
    sy1 = source.col,
    sx2 = sx1 + source.rowCount,
    sy2 = sy1 + source.colCount;
  const cx1 = Math.max(sx1, cut.row),
    cy1 = Math.max(sy1, cut.col);
  const cx2 = Math.min(sx2, cut.row + cut.rowCount),
    cy2 = Math.min(sy2, cut.col + cut.colCount);
  if (cx1 >= cx2 || cy1 >= cy2)
    return [
      new Range(source.row, source.col, source.rowCount, source.colCount),
    ];
  const parts: Range[] = [];
  if (cx1 > sx1) parts.push(new Range(sx1, sy1, cx1 - sx1, source.colCount));
  if (cx2 < sx2) parts.push(new Range(cx2, sy1, sx2 - cx2, source.colCount));
  if (cy1 > sy1) parts.push(new Range(cx1, sy1, cx2 - cx1, cy1 - sy1));
  if (cy2 < sy2) parts.push(new Range(cx1, cy2, cx2 - cx1, sy2 - cy2));
  return parts;
}
