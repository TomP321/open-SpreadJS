import type { DesignerApi as Designer } from '../../designer-api.ts';
import { activeRanges, activeSheet } from '../base.ts';

export function autoFitColumn(d: Designer): void {
  const sheet = activeSheet(d);
  for (const range of activeRanges(sheet)) {
    if (range.col < 0) continue;
    for (let col = range.col; col < range.col + range.colCount; col++)
      sheet.autoFitColumn(col);
  }
}
export function autoFitRow(d: Designer): void {
  const sheet = activeSheet(d);
  for (const range of activeRanges(sheet)) {
    if (range.row < 0) continue;
    for (let row = range.row; row < range.row + range.rowCount; row++)
      sheet.autoFitRow(row);
  }
}

export function hideRows(d: Designer, hide: boolean): void {
  const sheet = activeSheet(d);
  /* TASK 75 r5 unhide probe (REVISED by TASK 144 battery `unHideRows`): the ribbon
   * Unhide Rows records `visible: true` for EVERY row of the selection — also for rows
   * that were never hidden (both battery runs show `rows: [{visible:true},...]` x5 on
   * the pristine sheet). The old "touches only hidden rows" note measured the core API,
   * not this command. */
  for (const range of activeRanges(sheet))
    for (let i = 0; i < range.rowCount; i++) {
      const row = Math.max(0, range.row) + i;
      if (hide ? sheet.getRowVisible(row) : true)
        sheet.setRowVisible(row, !hide);
    }
}
export function hideColumns(d: Designer, hide: boolean): void {
  const sheet = activeSheet(d);
  // TASK 144 (battery `unHideColumns`): like `hideRows`, the command records `visible: true`
  // for every selected column.
  for (const range of activeRanges(sheet))
    for (let i = 0; i < range.colCount; i++) {
      const col = Math.max(0, range.col) + i;
      if (hide ? sheet.getColumnVisible(col) : true)
        sheet.setColumnVisible(col, !hide);
    }
}
