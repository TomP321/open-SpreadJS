import { type TableMutationState } from './table-mutation-state.ts';

export function tableInsertRows(
  table: TableMutationState,
  row: number,
  count: number,
  isInsertAfter?: boolean,
): void {
  const sheet = table.sheet;
  const start = table._paramIndex(row, 'row');
  const amount = Math.max(0, table._paramIndex(count, 'row'));
  // Trial: `row` must address an existing data row (probes f40c/f40e bounds).
  if (start >= table.rowCount) throw table._rangeError('row');
  const pos = isInsertAfter === true ? start + 1 : start;
  if (
    pos + amount > table.rowCount &&
    pos + amount > sheet.getRowCount() - table.row
  )
    throw table._rangeError('row');
  table._checkMoveConflict(
    'row',
    table.row + pos,
    table.row + table.rowCount - 1,
    amount,
    table.col,
    table.col + table.colCount - 1,
  );
  // TASK 132 (trial `t132-d5`): a data-bound table keeps its records in step — an
  // inserted data row splices an empty item into the source array.
  {
    const records = table.boundRecords();
    if (records)
      records.splice(
        pos,
        0,
        ...Array.from({ length: amount }, (): Record<string, unknown> => ({})),
      );
  }
  table._shiftDirtyRows(pos, amount, false);
  sheet._shiftRowsInColumns(
    table.row + pos,
    amount,
    table.col,
    table.col + table.colCount - 1,
    false,
  );
  table._growRowCount(amount);
  if (table.options.showFooter && table.dataSource) table.writeFooterValues();
  sheet._tablesChanged();
}

export function tableDeleteRows(
  table: TableMutationState,
  row: number,
  count: number,
): void {
  const sheet = table.sheet;
  const start = table._paramIndex(row, 'row');
  const requested = Math.max(0, table._paramIndex(count, 'row'));
  if (start >= table.rowCount) throw table._rangeError('row');
  // Trial (probes f40af, f40z-del-rows-*): an overshooting count is clamped to the
  // remaining data rows — the table keeps its header row, no "empty table" error.
  const amount = Math.min(requested, table.rowCount - start);
  table._checkMoveConflict(
    'row',
    table.row + start + amount,
    table.row + table.rowCount - 1,
    -amount,
    table.col,
    table.col + table.colCount - 1,
  );
  // TASK 132 (trial `t132-d6`): deleting table data rows removes the bound records.
  {
    const records = table.boundRecords();
    if (records) records.splice(start, amount);
  }
  table._shiftDirtyRows(start, amount, true);
  sheet._shiftRowsInColumns(
    table.row + start,
    amount,
    table.col,
    table.col + table.colCount - 1,
    true,
  );
  table._growRowCount(-amount);
  sheet._tablesChanged();
}
