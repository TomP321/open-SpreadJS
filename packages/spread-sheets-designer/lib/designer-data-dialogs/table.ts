import { dialogErrorMessage } from './dialog-error.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import { TemplateNames } from '../names-generated.ts';
import { activeRanges, activeSheet } from '../commands/actions.ts';
import { messageText } from '../resolve.ts';
import { columnName } from './column-reference.ts';

/**
 * TASK 68/TASK 109: like the trial, `insertTable` opens the small "Create Table"
 * dialog. TASK 109 measurement (?side=official): the range editor is prefilled
 * with the SELECTION verbatim in absolute A1 style (a single-cell selection stays
 * a single-cell table — no current-region expansion), and the header row is
 * detected from the data.
 */
export function showInsertTable(d: Designer): void {
  const sheet = activeSheet(d);
  const range = activeRanges(sheet)[0];
  const bounds = {
    row: Math.max(0, range?.row ?? 0),
    col: Math.max(0, range?.col ?? 0),
    rowCount: Math.max(1, range?.rowCount ?? 1),
    colCount: Math.max(1, range?.colCount ?? 1),
  };
  const region = bounds;
  const endCol = region.col + Math.max(1, region.colCount) - 1;
  const endRow = region.row + Math.max(1, region.rowCount) - 1;
  /* TASK 109: the trial's range editor prints a single-cell range as one cell. */
  const reference =
    region.rowCount === 1 && region.colCount === 1
      ? `$${columnName(region.col)}$${region.row + 1}`
      : `$${columnName(region.col)}$${region.row + 1}:$${columnName(endCol)}$${endRow + 1}`;
  /* TASK 109 re-measurement: the trial's table always starts with Header Row ON
   * (its 1x1 table from a numeric $B$2 has showHeader() === true); the header NAMES
   * come from the first row when it is text and fall back to Column1..n otherwise. */
  const headers: string[] = [];
  const cc = Math.max(1, region.colCount);
  const hasHeaders = true;
  for (let i = 0; i < cc; i++) {
    const value = sheet.getValue(region.row, region.col + i);
    headers.push(typeof value === 'string' ? value : `Column${i + 1}`);
  }
  d.showDialog(
    TemplateNames.InsertTableDialogTemplate ?? 'insertTableDialogTemplate',
    {
      range: reference,
      hasHeaders,
      headers: headers.join(', '),
      tableStyle: 'medium2',
    },
    (data) => {
      d.runUndoable('applyTable', { data });
      /* TASK 146 battery (table-chart/insertTable/ok, official probe): after creating the table the
       * trial expands the selection to the whole table and moves the active cell to its top-left. */
      const all = sheet.tables.all();
      const created = all[all.length - 1];
      if (created) {
        const area = created.range();
        sheet.setActiveCell(area.row, area.col);
        sheet.setSelection(area.row, area.col, area.rowCount, area.colCount);
      }
    },
    (error) => {
      if (dialogErrorMessage(error) !== 'Cancelled')
        d.showMessageBox(
          String(error),
          messageText(d, 'createTable', 'Create Table'),
          3,
        );
    },
  );
}
