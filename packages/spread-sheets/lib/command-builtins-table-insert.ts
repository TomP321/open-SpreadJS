import { Range } from './primitives.ts';
import { sheetAt, num, isRange } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';
import { findTable } from './command-table-lookup.ts';

export const tableInsertCommands: Record<string, SweepCommand> = {
  tableInsertColumns: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context, options);
      const table = findTable(sheet, options.tableName);
      const col = num(options.col) ?? num(options.column);
      const count = num(options.count);
      if (!table || col === undefined || count === undefined || count <= 0)
        return false;
      try {
        if (isUndo) {
          table.deleteColumns(col, count);
          return true;
        }
        table.insertColumns(col, count);
      } catch {
        return false;
      } // trial: false (no throw) for out-of-range requests
      return true; // trial: true (probe `cmd:table-ops2`)
    },
  },
  tableInsertRows: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context, options);
      const table = findTable(sheet, options.tableName);
      const row = num(options.row);
      const count = num(options.count);
      if (!table || row === undefined || count === undefined || count <= 0)
        return false;
      // TASK 139 (battery `g3.tableInsertRows_cmd`, official `dataTable.1/2 (missing)` +
      // `dataTable.3/4 = {1,2}/{3,4}`): the command's `row` is the table-relative row INCLUDING
      // the header row (row 1 inserts at the first data row, shifting the sheet rows from there),
      // not the data-row index — convert to the Table class's data-relative index.
      const dataRow = row - (table.options.showHeader ? 1 : 0);
      try {
        if (isUndo) {
          table.deleteRows(dataRow, count);
          return true;
        }
        table.insertRows(dataRow, count);
      } catch {
        return false;
      } // trial: false (no throw) for out-of-range requests
      return true; // trial: true and the table range grows by `count` (probe `cmd:table-ops2`)
    },
  },
  tableResize: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context, options);
      const table = findTable(sheet, options.tableName);
      if (!sheet || !table || !isRange(options.resizeToRange)) return false;
      // TASK 139 (battery `g3.tableResize_cmd`, official exec=true/recorded): the trial resizes
      // through the public `tables.resize` path; undo re-applies the remembered range.
      const before = table.range();
      // Replay reads the saved command-specific state from the open options record.
      const previous = options._beforeRange as Range | undefined;
      if (isUndo) {
        if (!previous) return false;
        sheet.tables.resize(table, previous);
        return true;
      }
      options._beforeRange = new Range(
        before.row,
        before.col,
        before.rowCount,
        before.colCount,
      );
      sheet.tables.resize(table, options.resizeToRange);
      return true;
    },
  },
  tableSubmitChanges: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context, options);
      // Probe the optional TableSheet capabilities on a base worksheet without changing the dispatch.
      const submit = (
        sheet as { submitChanges?: () => Promise<void> } | undefined
      )?.submitChanges;
      // Probe the optional TableSheet capabilities on a base worksheet without changing the dispatch.
      if (
        typeof submit !== 'function' ||
        typeof (sheet as { setDataView?: unknown }).setDataView !== 'function'
      )
        return false;
      void submit();
      return true;
    },
  },
};
