import { Range } from '../primitives.ts';
import { type Table } from './table-model.ts';

export function tableShowHeader(table: Table, value?: boolean): unknown {
  if (value === undefined) return table.options.showHeader;
  if (table.options.showHeader === value) return table;
  table.options.showHeader = value;
  if (table.sheet) {
    const data = table.dataRange();
    table.filter.range = new Range(
      data.row,
      data.col,
      data.rowCount,
      data.colCount,
    );
    if (value) table.writeHeaderValues();
    else table.filter._clearButtons();
  }
  return table;
}

export function tableShowFooter(
  table: Table,
  value?: boolean,
  isFooterInserted?: boolean,
): unknown {
  if (value === undefined) return table.options.showFooter;
  if (table.options.showFooter === value) return table;
  table.options.showFooter = value;
  if (value) {
    if (table.sheet && isFooterInserted === false) {
      table.sheet.addRows(table.footerIndex(), 1);
    }
    if (table.sheet) table.writeFooterValues();
  }
  if (table.sheet) {
    const data = table.dataRange();
    table.filter.range = new Range(
      data.row,
      data.col,
      data.rowCount,
      data.colCount,
    );
  }
  return table;
}

export function tableFilterButtonVisible(
  table: Table,
  tableColumnIndex?: number | boolean,
  value?: boolean,
): unknown {
  if (tableColumnIndex === undefined) {
    if (!table.options.showHeader) return false;
    let hasVisibleButton = false;
    for (let c = 0; c < table.colCount; c++)
      if (table.filter.filterButtonVisible(c) !== false)
        hasVisibleButton = true;
    return hasVisibleButton;
  }
  if (typeof tableColumnIndex === 'boolean') {
    for (let c = 0; c < table.colCount; c++)
      table.filter.filterButtonVisible(c, tableColumnIndex);
    return table;
  }
  if (value === undefined)
    return table.filter.filterButtonVisible(tableColumnIndex);
  table.filter.filterButtonVisible(tableColumnIndex, value);
  return table;
}

export function tableWriteFooterValues(table: Table): void {
  if (!table.sheet || !table.options.showFooter) return;
  const footer = table.footerIndex();
  for (let c = 0; c < table.colCount; c++) {
    const raw = table.columns[c]?.fields.footerFormula;
    if (typeof raw === 'string')
      table.sheet.setFormula(footer, table.col + c, raw);
  }
}
