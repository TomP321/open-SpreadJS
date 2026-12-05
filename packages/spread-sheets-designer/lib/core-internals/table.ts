import type { GC } from '@mescius/spread-sheets';
import type { GCRoot, Table } from './contract-types.ts';
import { extendView } from './view-helpers.ts';

/** Table style record returned by `table.style()` / accepted by `table.style(value)`. */
export type TableTheme = GC.Spread.Sheets.Tables.TableTheme;

/**
 * A nameless empty `TableTheme` — the "no table style" state the trial keeps after the Table
 * Styles gallery Clear (TASK 77 probe: `table.style()` then answers a name-less theme and the
 * serialized table omits the `style` key). Passing `null` instead would leave the core paint
 * path a value without `_style` to dereference (the trial's own guard; our core has none yet),
 * so the designer clears a table style by assigning this empty theme.
 */
export function emptyTableTheme(gc: GCRoot): TableTheme {
  return new gc.Spread.Sheets.Tables.TableTheme();
}

/* ------------------------------------------------------ table internals --- */

/** Internal table members the Table Rows/Columns insert/delete commands use. */
export interface TableInternals {
  _growRowCount?(delta: number): void;
  _growColCount?(delta: number): void;
  /** Rebuild the table around a new outer range (the "Resize Table" dialog). */
  _resize?(range: {
    row: number;
    col: number;
    rowCount: number;
    colCount: number;
  }): void;
}

export function tableInternals(table: Table): TableInternals & Table {
  return extendView<TableInternals, Table>(table);
}
