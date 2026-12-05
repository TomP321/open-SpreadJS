import { activeSheet } from '../commands/base.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import type { Sheet, Table } from './shared.ts';
import { repaint, text } from './shared.ts';
import { activeTable } from './table-selection.ts';

/**
 * The tables the DESIGNER converted into data tables (Table Binding group).
 *
 * The trial does not derive the launcher from the core's binding flags: a table
 * bound through the public `Table.bind()` API reports `isBinding()` true,
 * `bindingPath()` 'SalesData' and a `getBindingSource()` array, yet its ribbon
 * keeps "Convert to Data Table" and shows no "Convert from Data Table"
 * (`.probe/t74/binding39.mjs` + `.probe/t74/binding38.mjs` b/c with a re-selection). Only the table the command itself converts swaps to
 * "Convert from Data Table", bound to a NAMED source with an empty binding path
 * and the combo reading "Table1" (`.probe/t74/convert42-official.json`).
 * So the state is a designer-session fact, which ours remembers per designer.
 */
const dataTables = new WeakMap<Designer, Set<string>>();
const dataTableKeyOf = (sheetName: string, tableName: string): string =>
  JSON.stringify([sheetName, tableName]);
const dataTableKey = (d: Designer, table: Table): string =>
  dataTableKeyOf(activeSheet(d).name(), String(table.name()));

/** True when this designer converted `table` into a data table. */
export function isDataTable(
  d: Designer,
  table: Table | null = activeTable(d),
): boolean {
  if (!table) return false;
  return dataTables.get(d)?.has(dataTableKey(d, table)) ?? false;
}

/** A table whose model carries a binding (a path or a source), converted or not. */
export function isBoundTable(table: Table): boolean {
  return (
    String(table.bindingPath?.() ?? '') !== '' ||
    !!(table.getBindingSource?.() ?? null)
  );
}

export function markDataTable(
  d: Designer,
  table: Table,
  converted: boolean,
): void {
  const owned = dataTables.get(d) ?? new Set<string>();
  dataTables.set(d, owned);
  const key = dataTableKey(d, table);
  if (converted) owned.add(key);
  else owned.delete(key);
}
/** Records of the table's data area (Convert to Data Table builds the data source from them). */
export function tableRecords(
  sheet: Sheet,
  table: Table,
): Record<string, unknown>[] {
  const header = table.headerIndex();
  const range = table.range();
  const names = Array.from({ length: range.colCount }, (_, index) =>
    String(
      header >= 0
        ? (sheet.getValue(header, range.col + index) ??
            table.getColumnName(index))
        : table.getColumnName(index),
    ),
  );
  const out: Record<string, unknown>[] = [];
  const dataRange = table.dataRange();
  for (let r = 0; r < dataRange.rowCount; r++) {
    const record: Record<string, unknown> = {};
    for (let c = 0; c < range.colCount; c++)
      record[names[c] ?? `Column${c + 1}`] = sheet.getValue(
        dataRange.row + r,
        range.col + c,
      );
    out.push(record);
  }
  return out;
}
export function renameTable(d: Designer, table: Table, name: string): void {
  const trimmed = name.trim();
  const previous = String(table.name());
  if (!trimmed || trimmed === previous) return;
  const sheetName: string = activeSheet(d).name();
  const converted = isDataTable(d, table);
  try {
    table.name(trimmed);
  } catch {
    /* Trial message (transcribed from the running UI). */
    d.showMessageBox(
      text(
        d,
        'ribbon.tableDesign.duplicateTableName',
        'This name already exists. Names should be unique.',
      ),
      text(d, 'ribbon.tableDesign.tableName', 'Table Name'),
      1,
    );
    return;
  }
  /* A data table keeps its converted state under the new name (the trial names the
   * binding source after the table, `.probe/t74/convert42-official.json`). */
  const owned = dataTables.get(d);
  if (converted && owned) {
    owned.delete(dataTableKeyOf(sheetName, previous));
    owned.add(dataTableKeyOf(sheetName, trimmed));
  }
  repaint(d);
}
