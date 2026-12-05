import { Range } from '../primitives.ts';
import type { TableManagerState } from './table-manager-state.ts';
import { TableColumn, TableTheme } from './table-style.ts';
import { isValidTableName } from './table-name.ts';
import { Table, type TableOptions } from './table-model.ts';
import { type TableManager } from './table-manager.ts';

export function managerAdd(
  manager: TableManagerState,
  name?: string,
  row?: number,
  column?: number,
  rowCount?: number,
  columnCount?: number,
  style?: string | TableTheme,
  options?: TableOptions,
): Table {
  const tableName = name ?? manager.nextName();
  if (!isValidTableName(tableName))
    throw new Error('The table name is not valid.');
  const startRow = row ?? 0,
    startColumn = column ?? 0,
    rows = rowCount ?? 1,
    columns = columnCount ?? 1;
  const range = new Range(startRow, startColumn, rows, columns);
  if (
    range.row + range.rowCount > manager.sheet.getRowCount() ||
    range.col + range.colCount > manager.sheet.getColumnCount()
  )
    throw new RangeError('Invalid column index or column count.');
  for (const existing of manager.tables)
    if (existing.range().intersect(startRow, startColumn, rows, columns))
      throw new Error('The tables cannot be intersected.');
  if (manager.findByName(tableName))
    throw new Error(
      'The current worksheet already exists in a table with the same name.',
    );
  let theme: TableTheme | undefined;
  if (style === undefined) theme = manager._workbookTheme();
  else if (typeof style === 'string') theme = manager._themeName(style);
  else theme = style;
  const table = new Table(
    tableName,
    startRow,
    startColumn,
    rows,
    columns,
    theme,
    options,
  );
  table._attach(manager.sheet);
  manager.tables.push(table);
  // TASK 134 battery 6b (`tableAdd`): the trial announces the header row of the new table —
  // one `CellChanged` per header cell (value null).
  if (table.options.showHeader !== false)
    for (let columnIndex = 0; columnIndex < columns; columnIndex++)
      manager.sheet.changed(
        startRow,
        startColumn + columnIndex,
        3,
        'value',
        null,
        null,
      );
  manager.sheet._tablesChanged();
  return table;
}

export function managerAddFromDataSource(
  manager: TableManager,
  name: string,
  row: number,
  column: number,
  dataSource: unknown,
  style?: TableTheme,
  options?: TableOptions,
): Table {
  const rows: unknown[] = Array.isArray(dataSource) ? dataSource : [];
  // Object.keys accepts the original record; do not normalize malformed input.
  const columns = rows.length ? Object.keys(rows[0] as object) : [];
  const table = manager.add(
    name,
    row,
    column,
    rows.length + 1,
    Math.max(1, columns.length),
    style,
    options,
  );
  table.bind(
    columns.map((field, index) => new TableColumn(index + 1, field, field)),
    undefined,
    // The binding API is narrower than this entry point; retain the raw source.
    dataSource as object,
  );
  // TASK 132 (trial `t132-fds`): the records are never materialized into the cell
  // store — header and data cells resolve through the binding.
  return table;
}
