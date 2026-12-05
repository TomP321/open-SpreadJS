import { Range } from '../primitives.ts';
import { TableColumn } from './table-style.ts';
import { type Table } from './table-model.ts';

export function tableRefreshBinding(table: Table): void {
  const records = table.boundRecords();
  if (!records || !table.sheet) return;
  table.sheet._enableBindings();
  if (
    table.options.autoGenerateColumns &&
    !table.columns.some((c) => c.dataField())
  )
    table.columns = Object.keys(records[0] ?? {}).map(
      (key, i) => new TableColumn(i + 1, key, key),
    );
  table.colCount = Math.max(1, table.columns.length);
  table.rowCount = records.length;
  table.sheet.suspendPaint();
  table.sheet.suspendDirty();
  try {
    // TASK 132 (trial `t132-d8`): bound data and header cells stay out of the cell
    // store — the trial's sheet JSON of a bound table carries no values.
    const data = table.dataRange();
    table.filter.range = new Range(
      data.row,
      data.col,
      data.rowCount,
      data.colCount,
    );
    table.filter.extendedRange = table.filter.range;
  } finally {
    table.sheet.resumeDirty();
    table.sheet.resumePaint();
  }
  table.sheet._tablesChanged();
}

export function tableBind<T extends Table>(
  table: T,
  columns: TableColumn[],
  path?: string,
  dataSource?: object | string,
): T {
  if (path !== undefined) table.options.bindingPath = path;
  if (dataSource !== undefined) {
    table.dataSource = dataSource;
    // Trial `t132-boundAfter`: binding a fresh dataSource with autoGenerateColumns on
    // rebuilds the columns from the data keys; the passed columns only survive when
    // generation is switched off.
    if (table.options.autoGenerateColumns) table.columns = [];
    else table.columns = columns;
  } else {
    table.columns = columns;
  }
  table._refreshBinding();
  return table;
}

export function tableBindColumns(table: Table, columns: TableColumn[]): void {
  // TASK 132 (trial `t132-q7/q7b/q8`): a rebind replaces the column matched by
  // column id in place; columns the call does not mention keep their binding at
  // their position (they stay serialized, and an untouched auto column keeps its
  // dataField as the header name).
  table.columns = table.columns.map(
    (column) => columns.find((c) => c.id() === column.id()) ?? column,
  );
  for (const column of columns)
    if (!table.columns.some((c) => c.id() === column.id()))
      table.columns.push(column);
  if (table.sheet) table.writeHeaderValues();
}
