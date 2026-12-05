import { Range } from '../primitives.ts';

/**
 * TASK 134 (battery 2 `deleteCol.st.cf`, probe `delCol1`/`delOverlapStart`/`shrink13`): the trial
 * moves a rule/validation range with an axis splice — it truncates only when the cut is INSIDE the
 * range, keeps the size when the splice straddles the near edge, and drops a wholly covered range.
 * `setRowCount`/`setColumnCount` shrink calls never reach here (the trial leaves the range intact).
 */
export function shiftRangeOnAxis(
  range: Range,
  axis: 'row' | 'col',
  index: number,
  amount: number,
  remove: boolean,
): Range | null {
  const start = axis === 'row' ? range.row : range.col;
  const size = axis === 'row' ? range.rowCount : range.colCount;
  const cross = axis === 'row' ? range.colCount : range.rowCount;
  const crossStart = axis === 'row' ? range.col : range.row;
  const end = start + size;
  const mk = (nextStart: number, nextSize: number): Range =>
    axis === 'row'
      ? new Range(nextStart, crossStart, nextSize, cross)
      : new Range(crossStart, nextStart, cross, nextSize);
  if (remove) {
    if (end <= index) return range;
    if (start >= index + amount) return mk(start - amount, size);
    const overlap = Math.min(end, index + amount) - Math.max(start, index);
    if (start >= index && end > index + amount)
      return mk(index, size - overlap);
    const nextEnd = Math.min(end, index);
    const nextSize = nextEnd - start;
    return nextSize > 0 ? mk(start, nextSize) : null;
  }
  if (index <= start) return mk(start + amount, size);
  if (index < end) return mk(start, size + amount);
  return range;
}
