import type { DesignerApi as Designer } from '../designer-api.ts';
import type { Sheet, Table } from './shared.ts';
import { repaint, text } from './shared.ts';
import {
  isBoundTable,
  markDataTable,
  renameTable,
  tableRecords,
} from './table-binding.ts';
import { tableFlag, tableStyleFlags } from './table-flags.ts';
import { showResizeTableDialog } from './table-resize.ts';
import { activeTable } from './table-selection.ts';

export function executeTableCommand(
  d: Designer,
  name: string,
  value: unknown,
  sheet: Sheet,
): boolean {
  /* ---- Table Design ---- */
  if (name === 'tableName') {
    const table = activeTable(d);
    if (table) renameTable(d, table, String(value ?? ''));
    return true;
  }
  if (name === 'resizeTable') {
    const table = activeTable(d);
    if (table) showResizeTableDialog(d, table);
    return true;
  }
  if (name === 'convertToRange') {
    const table = activeTable(d);
    if (table) d.showConvertTableDialog(String(table.name()));
    return true;
  }
  if (name in tableStyleFlags) {
    const table = activeTable(d);
    /* Undoable: the trial's Ctrl+Z restores a table style option. */
    if (table)
      d.runUndoable('applyTableFlag', {
        table: table.name(),
        flag: tableStyleFlags[name],
        value: !tableFlag(table, tableStyleFlags[name]),
      });
    return true;
  }
  if (name === 'tableStyleTotalRow') {
    const table = activeTable(d);
    if (table) d.runUndoable('toggleTableTotalsRow', { table: table.name() });
    return true;
  }
  if (name === 'tableBindingSource') {
    const table = activeTable(d);
    if (table) {
      table.bindingPath(String(value ?? '').trim());
      repaint(d);
    }
    return true;
  }
  if (name === 'ConvertToDataTable') {
    const table = activeTable(d);
    if (!table) return true;
    /* A table the APPLICATION bound through `Table.bind()` is not convertible: the
     * trial answers with an error box reading "Can't convert a binding table"
     * (`.probe/t74/convert42-official.json`). Only a regular table asks. */
    if (isBoundTable(table)) {
      d.showMessageBox(
        text(
          d,
          'ribbon.tableDesign.convertBindingTableError',
          "Can't convert a binding table",
        ),
        'SpreadJS Designer',
        3,
        undefined,
        undefined,
        1,
      );
      return true;
    }
    d.showMessageBox(
      text(
        d,
        'ribbon.tableDesign.convertToDataTableConfirm',
        'Do you want to convert the regular table to a data table?',
      ),
      'SpreadJS Designer',
      2,
      (result) => {
        if (result !== 1) return;
        const records = tableRecords(sheet, table);
        /* `columns` is our core's public table member (the contract types the getter
         * only through `getColumnName`), so the rebind passes it through a view.
         * The path stays empty and the records are the source itself — the trial's
         * converted table reads back `bindingPath()` '' with a named binding source
         * (`.probe/t74/convert42-official.json`), and our core resolves a source-less bind the same way
         * its own workbook loader does. */
        const columns =
          (table as { columns?: Parameters<Table['bind']>[0] }).columns ?? [];
        table.bind(columns, undefined, records);
        markDataTable(d, table, true);
        repaint(d);
      },
      undefined,
      1 /* MessageBoxButtons.okCancel: the trial's box has OK and Cancel */,
    );
    return true;
  }
  if (name === 'ConvertFromDataTable') {
    const table = activeTable(d);
    if (!table) return true;
    d.showMessageBox(
      text(
        d,
        'ribbon.tableDesign.convertFromDataTableConfirm',
        'Do you want to convert the data table to a regular table?',
      ),
      'SpreadJS Designer',
      2,
      (result) => {
        if (result !== 1) return;
        // The core binding source is writable but not exposed as a property by the contract.
        const tableExtra = table as { dataSource?: unknown };
        tableExtra.dataSource = null;
        table.bindingPath('');
        markDataTable(d, table, false);
        repaint(d);
      },
      undefined,
      1 /* MessageBoxButtons.okCancel: the trial's box has OK and Cancel */,
    );
    return true;
  }
  return false;
}
