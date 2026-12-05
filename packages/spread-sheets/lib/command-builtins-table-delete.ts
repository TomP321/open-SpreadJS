import { Style } from './primitives.ts';
import { VIEW, sheetAt, num } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';
import { findTable } from './command-table-lookup.ts';

export const tableDeleteCommands: Record<string, SweepCommand> = {
  tableDeleteColumns: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context, options);
      const table = findTable(sheet, options.tableName);
      const col = num(options.col) ?? num(options.column);
      const count = num(options.count);
      if (
        !sheet ||
        !table ||
        col === undefined ||
        count === undefined ||
        count <= 0
      )
        return false;
      if (col <= table.range().col) return false; // trial-style guard: keep the first table column
      if (isUndo) {
        // TASK 139 (battery `g3.tableDeleteColumns_cmd`, official `u1` fully restoring the
        // column): the trial's undo re-inserts the columns and replays their cells directly —
        // calling the public `insertColumns` at the same index would fail its bounds check
        // (the deleted index no longer names an existing column), so the command snapshots
        // the affected cells and restores them after the insert.
        // Replay reads the saved command-specific state from the open options record.
        const state = options._undoColumns as
          | {
              amount: number;
              cells: {
                row: number;
                col: number;
                value?: unknown;
                formula?: string;
                style?: unknown;
              }[];
            }
          | undefined;
        if (!state) return false;
        const dataCount = table.dataRange().colCount;
        try {
          if (col < dataCount) table.insertColumns(col, state.amount);
          else
            table.insertColumns(Math.max(0, dataCount - 1), state.amount, true);
          for (const cell of state.cells) {
            if (typeof cell.formula === 'string')
              sheet._setFormula(cell.row, cell.col, cell.formula);
            else if (cell.value !== undefined)
              sheet.setValue(cell.row, cell.col, cell.value);
            if (cell.style instanceof Style)
              sheet.setStyle(cell.row, cell.col, cell.style.clone());
          }
          table._syncNamesFromHeader();
        } catch {
          return false;
        }
        // TASK 139 (battery `g3.tableDeleteColumns_cmd`, official `u1.vb`:
        // `tables.0.rowFilter.sortInfo {} added`): the trial's undo of this command leaves an
        // empty sort record on the table filter — the only residue that makes its
        // `undoRestores` false. Mirror the observable artifact.
        // Restore the legacy empty sort marker in the filter’s private state.
        (table.filter as unknown as { sort?: unknown }).sort = {};
        return true;
      }
      const header = table.headerIndex();
      const rowStart = header >= 0 ? header : table.row;
      const rowEnd = rowStart + table.rowCount + (header >= 0 ? 1 : 0) - 1;
      const snapshot: {
        row: number;
        col: number;
        value?: unknown;
        formula?: string;
        style?: unknown;
      }[] = [];
      const area = sheet.areas.get(VIEW);
      for (let row = rowStart; row <= rowEnd; row++)
        for (let offset = 0; offset < count; offset++) {
          const cell = area?.cells.get(row, table.col + col + offset);
          if (!cell) continue;
          snapshot.push({
            row,
            col: table.col + col + offset,
            ...(cell.value !== undefined ? { value: cell.value } : {}),
            ...(typeof cell.formula === 'string'
              ? { formula: cell.formula }
              : {}),
            ...(cell.style !== undefined ? { style: cell.style } : {}),
          });
        }
      try {
        table.deleteColumns(col, count);
      } catch {
        return false;
      }
      options._undoColumns = { amount: count, cells: snapshot };
      return true; // trial: true with { tableName, col, count } (probe `cmd:table-ops2`)
    },
  },
  tableDeleteRows: {
    canUndo: true,
    execute(context, options) {
      // Trial probes `cmd:delete-rows-fresh`/`cmd:delete-rows-variants`: the trial core
      // returned `false` for every probed option shape ({ row, count }, { rows:[...], count },
      // header/last-row variants, with and without selection) on plain range tables - the
      // command needs its UI-internal state. We mirror the observable outcome; row removal
      // for regular tables goes through `Worksheet.deleteRows` and the context-menu paths.
      const sheet = sheetAt(context, options);
      const table = findTable(sheet, options.tableName);
      if (!table) return false;
      return false;
    },
  },
};
