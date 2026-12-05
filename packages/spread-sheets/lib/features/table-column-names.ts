import { TableColumn } from './table-style.ts';
import { type Table } from './table-model.ts';

export function tableResetColumns(table: Table): void {
  table.columns = Array.from({ length: table.colCount }, (_, index) => {
    const existing =
      table.sheet && table.options.showHeader
        ? table.sheet.getValue(table.headerIndex(), table.col + index)
        : undefined;
    const name =
      existing != null && String(existing) !== ''
        ? String(existing)
        : `Column${index + 1}`;
    return new TableColumn(index + 1, undefined, name);
  });
}

export function tableSetHeaderColumn(
  table: Table,
  index: number,
  value: unknown,
): void {
  const column = table.columns[index];
  if (!column) return;
  if (value === null || value === undefined || String(value) === '') {
    column.name(`Column${column.id()}`);
    return;
  }
  const suggested = String(value);
  const taken = new Set(
    table.columns
      .filter((other) => other !== column)
      .map((other) => String(other.name() ?? '').toLowerCase())
      .filter((n) => n !== ''),
  );
  let name = suggested;
  if (taken.has(name.toLowerCase())) {
    name = `${suggested}${index + 1}`;
    for (let bump = 2; taken.has(name.toLowerCase()); bump++)
      name = `${suggested}${index + 1}${bump}`;
  }
  column.name(name);
  table._blankColumns.delete(index);
}

export function tableSyncNamesFromHeader(table: Table): void {
  if (table.dataSource || !table.sheet) return;
  const header = table.headerIndex();
  if (header < 0) return;
  const used = new Set<string>();
  for (let c = 0; c < table.columns.length; c++) {
    // TASK 132: read the STORED header cell (raw store), not the virtual display —
    // the display mirrors the column names themselves.
    const value = table.sheet.areas
      .get(0)
      ?.cells.getValue(header, table.col + c);
    const name =
      value !== null && value !== undefined && String(value) !== ''
        ? String(value)
        : undefined;
    if (name === undefined) continue;
    const final = used.has(name) ? `${name}${c + 1}` : name;
    used.add(final);
    if (String(table.columns[c].name() ?? '') !== final) {
      table.columns[c].name(final);
      table._blankColumns.delete(c);
    }
  }
}
