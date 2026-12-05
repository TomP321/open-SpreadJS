import { CellBindingSource, getPath, setPath } from './binding.ts';
import { type Table } from './table-model.ts';

export function tableBoundRecords(
  table: Table,
): Record<string, unknown>[] | null {
  const source = table.dataSource ?? table.sheet?.getDataSource();
  let records: unknown;
  if (source instanceof CellBindingSource)
    records = source.getValue(table.options.bindingPath);
  else if (table.options.bindingPath)
    records = getPath(source, table.options.bindingPath);
  else records = source;
  return Array.isArray(records) ? records : null;
}

export function tableBindingValue(
  table: Table,
  row: number,
  col: number,
): { value: unknown } | undefined {
  const header = table.headerIndex();
  if (
    header >= 0 &&
    row === header &&
    col >= table.col &&
    col < table.col + table.colCount
  )
    return { value: table.getColumnName(col - table.col) };
  const records = table.boundRecords(),
    range = table.dataRange();
  if (!records) return undefined;
  if (!range.contains(row, col)) return undefined;
  const record = records[row - range.row],
    column = table.columns[col - range.col];
  if (!record || !column) return { value: null };
  return {
    value: getPath(record, String(column.dataField() ?? column.name())) ?? null,
  };
}

export function tableSetBindingValue(
  table: Table,
  row: number,
  col: number,
  value: unknown,
): void {
  const records = table.boundRecords(),
    range = table.dataRange();
  if (!records || !range.contains(row, col)) return;
  const index = row - range.row,
    record = records[index],
    column = table.columns[col - range.col];
  if (record && column) {
    // First pending change of the data row snapshots it for `getDirtyRows` (trial `t132-d4`).
    if (!table._dirtyOriginals.has(index))
      table._dirtyOriginals.set(index, { ...record });
    setPath(record, String(column.dataField() ?? column.name()), value);
  }
}
