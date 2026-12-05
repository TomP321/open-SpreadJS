import { activeSheet } from '../commands/base.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import type { Table } from './shared.ts';
import { cursor } from './shared.ts';

/** The table whose range contains the active cell (null when there is none). */
export function activeTable(d: Designer): Table | null {
  const sheet = activeSheet(d);
  const { row, col } = cursor(d);
  for (const table of sheet.tables.all()) {
    const range = table.range();
    if (range.rowCount <= 0 || range.colCount <= 0) continue;
    if (
      row >= range.row &&
      row < range.row + range.rowCount &&
      col >= range.col &&
      col < range.col + range.colCount
    )
      return table;
  }
  return null;
}

export function hasActiveTable(d: Designer): boolean {
  return activeTable(d) !== null;
}
