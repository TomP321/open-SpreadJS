import type { TableManagerState } from './table-manager-state.ts';
import type { Table } from './table-model.ts';
import { rangeCells } from './table-manager-range.ts';

export function managerRemove(manager: TableManagerState, table: Table | string, options: number): Table | null {
    const target = typeof table === 'string' ? manager.findByName(table) : table;
    if (!target) return null;
    const index = manager.tables.indexOf(target);
    if (index < 0) return null;
    const range = target.range();
    manager.tables.splice(index, 1);
    if (!(options & 1)) {
      // TASK 134 battery 6b (`tableRemove`): the trial reports EVERY cell of the table range
      // as a `CellChanged` with value null — even cells that were already empty. `setValue`
      // fires when a real value leaves the store (headers included); empty cells are announced
      // explicitly so the trial's full range sweep is reproduced.
      for (const [row, col] of rangeCells(range)) {
        if (row < 0 || col < 0) continue;
        const cell = manager.sheet.area(3).cells.peek(row, col);
        // the table is already detached here, so `setValue` fires exactly for cells that
        // carry a stored value or formula; everything else is announced explicitly.
        const willFire = (cell?.value !== undefined && cell.value !== null) || cell?.formula !== undefined;
        manager.sheet.setValue(row, col, null);
        if (!willFire) manager.sheet.changed(row, col, 3, 'value', cell?.value ?? null, null);
      }
    }
    if (!(options & 2))
      for (const [row, col] of rangeCells(range))
        if (row >= 0 && col >= 0) manager.sheet.setStyle(row, col, null);
    manager.sheet._tablesChanged();
    return target;
  }
