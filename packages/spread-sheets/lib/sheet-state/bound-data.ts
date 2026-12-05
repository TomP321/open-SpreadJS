import type { Worksheet } from '../worksheet.ts';
import { getPath } from '../features/binding.ts';

/**
 * The bound record of a row, viewed through the sheet's column bindings: a shallow
 * copy of the record plus one flat entry per bound column named after its binding
 * path (TASK 132 trial `t132-s4`: the official dirty-report item carries both the
 * `customer` object and a flat `customer.name` entry).
 */
export function boundView(
  sheet: Worksheet,
  row: number,
): Record<string, unknown> {
  const record = sheet.source?.[row];
  const view: Record<string, unknown> =
    record && typeof record === 'object' ? { ...record } : {};
  for (const [, column] of sheet.boundColumns) {
    const columnName = column.name;
    if (typeof column.value === 'function')
      view[columnName] = column.value(record) ?? null;
    else if (record === undefined) view[columnName] = null;
    else view[columnName] = getPath(record, column.name) ?? null;
  }
  return view;
}

/** The bound records, whichever binding style the sheet uses. */
function boundItems(sheet: Worksheet): unknown[] | null {
  if (sheet.cellSource) {
    const source = sheet.cellSource.getSource();
    return Array.isArray(source) ? source : null;
  }
  return Array.isArray(sheet.source) ? sheet.source : null;
}

/**
 * `getDataItem`: the bound record of that row. Like the trial, a row outside
 * the records answers an object carrying the registered data column names with
 * `null` values (an empty object when no data column is registered), and an
 * unbound sheet answers `null`.
 */
export function getDataItem(sheet: Worksheet, row: number): unknown {
  const items = boundItems(sheet);
  if (!items) return null;
  const item = items[row];
  // Trial `t132-c1/b5`: an item that lacks one of the registered data columns
  // answers an augmented COPY carrying each column's value (a `value`-function
  // column shows its computed result) — the live record is never written by the read.
  if (item !== undefined && item !== null) {
    // Keep the original in-operator semantics for bound records supplied by consumers.
    const missing = [...sheet.boundColumns.values()].filter(
      (column) => !(column.name in (item as object)),
    );
    return missing.length ? boundView(sheet, row) : item;
  }
  if (item === null) return item;
  const result: Record<string, unknown> = {};
  for (const [, column] of sheet.boundColumns) result[column.name] = null;
  return result;
}

/**
 * `getDataColumnName`: the data column name bound to that sheet column - `null`
 * when nothing is bound or the index is outside the sheet, `undefined` when the
 * column exists but carries no data column (trial-verified distinction).
 */
export function getDataColumnName(
  sheet: Worksheet,
  column: number,
): string | null | undefined {
  if (!boundItems(sheet)) return null;
  if (column < 0 || column >= sheet.getColumnCount()) return null;
  return sheet.boundColumns.get(column)?.name ?? undefined;
}
