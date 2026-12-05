import { Range } from '../primitives.ts';
import { type TableMutationState } from './table-mutation-state.ts';

export function tableDeleteColumns(
  table: TableMutationState,
  col: number,
  count: number,
): void {
  const sheet = table.sheet;
  const start = table._paramIndex(col, 'col');
  const requested = Math.max(0, table._paramIndex(count, 'col'));
  if (start >= table.colCount) throw table._rangeError('col');
  // Trial (probes f40af, f40w-del-cols): deleting the full width from index 0 is refused,
  // an overshooting count is clamped to the remaining data columns.
  if (start === 0 && requested >= table.colCount)
    throw new Error('The param count to delete will cause empty table.');
  const amount = Math.min(requested, table.colCount - start);
  const header = table.headerIndex();
  const rowStart = header >= 0 ? header : table.row;
  const rowEnd = rowStart + table.rowCount + (header >= 0 ? 1 : 0) - 1;
  table._checkMoveConflict(
    'col',
    table.col + start + amount,
    table.col + table.colCount - 1,
    -amount,
    rowStart,
    rowEnd,
  );
  sheet._shiftColumnsInRows(table.col + start, amount, rowStart, rowEnd, true);
  table.columns.splice(start, amount);
  {
    const remapped = new Set<number>();
    for (const index of table._blankColumns) {
      if (index >= start + amount) remapped.add(index - amount);
      else if (index < start) remapped.add(index);
    }
    table._blankColumns.clear();
    for (const index of remapped) table._blankColumns.add(index);
  }
  table._growColCount(-amount);
  const data = table.dataRange();
  table.filter.range = new Range(
    data.row,
    data.col,
    data.rowCount,
    data.colCount,
  );
  table.filter.extendedRange = table.filter.range;
  if (header >= 0) table.writeHeaderValues();
  sheet._tablesChanged();
}
