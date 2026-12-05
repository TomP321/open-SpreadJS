import { Range } from '../primitives.ts';
import type { Worksheet } from '../worksheet.ts';
import type { Table } from './tables.ts';
import { TableColumn } from './table-style.ts';

export function _attach(table: Table, sheet: Worksheet): void {
  table.sheet = sheet;
  const data = table.dataRange();
  table.filter.range = new Range(
    data.row,
    data.col,
    data.rowCount,
    data.colCount,
  );
  table.filter.extendedRange = new Range(
    data.row,
    data.col,
    data.rowCount,
    data.colCount,
  );
  table.filter._attach(sheet);
  for (let c = 0; c < table.colCount; c++)
    table.filter.filterButtonVisible(c, true);
  if (table.options.showHeader) {
    // Existing header text becomes the column names and must not be overwritten.
    for (let c = 0; c < table.colCount; c++) {
      const existing = sheet.getValue(table.headerIndex(), table.col + c);
      if (existing != null && String(existing) !== '')
        table.columns[c]?.name(String(existing));
    }
    table.writeHeaderValues();
  }
  if (table.options.showFooter) {
    const footerValueRow =
      table.footerIndex() - (table.options.showHeader ? 1 : 0);
    for (let c = 0; c < table.colCount; c++) {
      const column = table.columns[c];
      if (typeof column?.fields.footerFormula === 'string') continue;
      const value = sheet.getValue(footerValueRow, table.col + c);
      if (value != null) column.fields.value = value;
    }
  }
}

export function _resize(table: Table, range: Range): void {
  const previousCol = table.col;
  const delta = range.col - previousCol;
  table.col = range.col;
  table.colCount = range.colCount;
  table.row = range.row + (table.options.showHeader ? 1 : 0);
  table.rowCount = Math.max(
    0,
    range.rowCount -
      (table.options.showHeader ? 1 : 0) -
      (table.options.showFooter ? 1 : 0),
  );
  if (delta > 0) {
    const dropped = table.columns.splice(0, delta);
    table.columns.push(...dropped);
    while (table.columns.length < table.colCount) {
      const column = new TableColumn(
        table.columns.length + 1,
        undefined,
        `Column${table.columns.length + 1}`,
      );
      table.columns.push(column);
    }
  } else if (delta < 0) {
    for (let i = 0; i < -delta; i++) {
      const column = new TableColumn(i + 1, undefined, `Column${i + 1}`);
      table.columns.unshift(column);
    }
    if (table.columns.length > table.colCount)
      table.columns.length = table.colCount;
  }
  while (table.columns.length < table.colCount) {
    const column = new TableColumn(
      table.columns.length + 1,
      undefined,
      `Column${table.columns.length + 1}`,
    );
    table.columns.push(column);
  }
  if (table.columns.length > table.colCount)
    table.columns.length = table.colCount;
  if (table.filter._hasButtons())
    for (let c = 0; c < table.colCount; c++)
      if (table.filter.filterButtonVisible(c) === undefined)
        table.filter.filterButtonVisible(c, true);
  if (table.sheet) table.writeHeaderValues();
}
