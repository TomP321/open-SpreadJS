import type { Table } from './tables.ts';

export function _shift(
  table: Table,
  axis: 'row' | 'col',
  index: number,
  amount: number,
  remove: boolean,
  resize = false,
): void {
  const range = table.range();
  const start = axis === 'row' ? range.row : table.col;
  const count = axis === 'row' ? range.rowCount : table.colCount;
  const end = start + count;
  const pos = axis === 'row' ? table.row : table.col;
  const dataEnd = pos + (axis === 'row' ? table.rowCount : table.colCount);
  if (remove) {
    // TASK 134 (battery 2 `setRowCountShrink.st.tables`/`setColCountShrink.st.tables`): a
    // `setRowCount`/`setColumnCount` shrink keeps the table's recorded size (it may overhang the
    // new edge); only a real `deleteRows`/`deleteColumns` splice cuts it.
    const removed = resize
      ? 0
      : Math.max(0, Math.min(end, index + amount) - Math.max(start, index));
    if (axis === 'row')
      table.rowCount = resize
        ? table.rowCount
        : Math.max(
            0,
            table.rowCount -
              Math.max(
                0,
                Math.min(dataEnd, index + amount) - Math.max(pos, index),
              ),
          );
    else table.colCount = Math.max(1, table.colCount - removed);
    if (start >= index + amount) {
      if (axis === 'row') table.row -= amount;
      else table.col -= amount;
    }
  } else if (index <= start) {
    if (axis === 'row') table.row += amount;
    else table.col += amount;
  } else if (index < end) {
    if (axis === 'row') table.rowCount += amount;
    else table.colCount += amount;
  }
}
