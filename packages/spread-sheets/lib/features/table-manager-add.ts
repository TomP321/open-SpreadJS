import { Range } from '../primitives.ts';
import type { TableManagerState } from './table-manager-state.ts';
import { TableColumn, TableTheme } from './table-style.ts';
import { isValidTableName } from './table-name.ts';
import { Table, type TableOptions } from './table-model.ts';
import { type TableManager } from './table-manager.ts';

export function managerAdd(manager: TableManagerState, name?: string, row?: number, column?: number, rowCount?: number, columnCount?: number, style?: string | TableTheme, options?: TableOptions): Table {
    const tableName = name ?? manager.nextName();
    if (!isValidTableName(tableName)) throw new Error('The table name is not valid.');
    const r = row ?? 0, c = column ?? 0, rc = rowCount ?? 1, cc = columnCount ?? 1;
    const range = new Range(r, c, rc, cc);
    if (range.row + range.rowCount > manager.sheet.getRowCount() || range.col + range.colCount > manager.sheet.getColumnCount())
      throw new RangeError('Invalid column index or column count.');
    for (const existing of manager.tables)
      if (existing.range().intersect(r, c, rc, cc)) throw new Error('The tables cannot be intersected.');
    if (manager.findByName(tableName)) throw new Error('The current worksheet already exists in a table with the same name.');
    const theme =
      style === undefined
        ? manager._workbookTheme()
        : typeof style === 'string'
          ? manager._themeName(style)
          : style;
    const table = new Table(tableName, r, c, rc, cc, theme, options);
    table._attach(manager.sheet);
    manager.tables.push(table);
    // TASK 134 battery 6b (`tableAdd`): the trial announces the header row of the new table —
    // one `CellChanged` per header cell (value null).
    if (table.options.showHeader !== false)
      for (let ccIndex = 0; ccIndex < cc; ccIndex++) manager.sheet.changed(r, c + ccIndex, 3, 'value', null, null);
    manager.sheet._tablesChanged();
    return table;
  }

export function managerAddFromDataSource(manager: TableManager, name: string, row: number, column: number, dataSource: unknown, style?: TableTheme, options?: TableOptions): Table {
    const rows = Array.isArray(dataSource) ? dataSource : [];
    const columns = rows.length ? Object.keys(rows[0] as object) : [];
    const table = manager.add(name, row, column, rows.length + 1, Math.max(1, columns.length), style, options);
    table.bind(
      columns.map((field, index) => new TableColumn(index + 1, field, field)),
      undefined,
      dataSource as object,
    );
    // TASK 132 (trial `t132-fds`): the records are never materialized into the cell
    // store — header and data cells resolve through the binding.
    return table;
  }
