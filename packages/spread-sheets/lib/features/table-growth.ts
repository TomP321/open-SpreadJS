import { Range } from '../primitives.ts';
import { TableColumn } from './table-style.ts';
import { type Table } from './table-model.ts';

export function tableGrowRowCount(table: Table, delta: number): void {
  table.rowCount = Math.max(0, table.rowCount + delta);
  const data = table.dataRange();
  table.filter.range = new Range(
    data.row,
    data.col,
    data.rowCount,
    data.colCount,
  );
  table.filter.extendedRange = table.filter.range;
  table.sheet._tablesChanged();
}

export function tableGrowColCount(table: Table, delta: number): void {
  const old = table.colCount;
  table.colCount = Math.max(1, table.colCount + delta);
  if (table.colCount > old)
    for (let c = old; c < table.colCount; c++) {
      const existing =
        table.sheet && table.options.showHeader
          ? table.sheet.getValue(table.headerIndex(), table.col + c)
          : undefined;
      const name =
        existing != null && String(existing) !== ''
          ? String(existing)
          : `Column${c + 1}`;
      if (existing == null || String(existing) === '')
        table._blankColumns.add(c);
      table.columns.push(new TableColumn(c + 1, undefined, name));
    }
  else {
    table.columns.length = table.colCount;
    for (const index of [...table._blankColumns])
      if (index >= table.colCount) table._blankColumns.delete(index);
  }
  const data = table.dataRange();
  table.filter.range = new Range(
    data.row,
    data.col,
    data.rowCount,
    data.colCount,
  );
  table.filter.extendedRange = table.filter.range;
  for (let c = 0; c < table.colCount; c++)
    table.filter.filterButtonVisible(c, true);
  table.sheet._tablesChanged();
}

export function tableGrow(table: Table, rows: number, cols: number): void {
  table.rowCount += rows;
  table.colCount += cols;
  if (cols > 0)
    while (table.columns.length < table.colCount) {
      table._blankColumns.add(table.columns.length);
      const column = new TableColumn(
        table.columns.length + 1,
        undefined,
        `Column${table.columns.length + 1}`,
      );
      table.columns.push(column);
    }
  if (table.sheet) table.writeHeaderValues();
  table.sheet?.invalidateLayout();
}
