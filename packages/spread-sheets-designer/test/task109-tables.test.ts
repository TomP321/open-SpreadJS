// @vitest-environment jsdom
/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 109 (tables as a user): the Insert > Table flow measured black-box on the
 * running v19 trial (`?side=official`, 2026-11-24):
 *  - the big Table button's MAIN half runs `insertTable` (only the caret opens the
 *    From Data Table menu);
 *  - the Create Table dialog prefills the range editor with the SELECTION verbatim
 *    (a single cell stays a single-cell table, printed as `$B$2`), OK creates
 *    `Table1` at that range with the trial defaults: showHeader/bandRows/
 *    filterButtonVisible true, showResizeHandle TRUE, style `medium2`;
 *  - the created table paints like the trial (bands + white header text): the
 *    resolved-style cascade gains the table level, so the table change must
 *    invalidate the view layout (core task109 test), and
 *  - structured references (`=SUM(Table1[Q1])`) evaluate inside the designer flow.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { showInsertTable } from '../lib/designer-data-dialogs.ts';
import { applyTableCell } from '../lib/commands/data-actions.ts';

const ROWS = [
  ['Region', 'Q1', 'Q2', 'Q3', 'Q4', 'Total'],
  ['North', 120, 135, 150, 165, 570],
  ['South', 90, 105, 95, 125, 415],
  ['East', 75, 80, 90, 100, 345],
  ['West', 110, 115, 105, 130, 460],
];

function makeDesigner(selection: {
  row: number;
  col: number;
  rowCount: number;
  colCount: number;
}): { d: any; sheet: any; opened: any[] } {
  const workbook = new GC.Spread.Sheets.Workbook();
  const sheet = workbook.getActiveSheet();
  ROWS.forEach((row, r) =>
    row.forEach((value, c) => sheet.setValue(r, c, value)),
  );
  for (let r = 1; r <= 4; r++)
    sheet.setFormula(r, 5, `=SUM(B${r + 1}:E${r + 1})`);
  sheet.setSelection(
    selection.row,
    selection.col,
    selection.rowCount,
    selection.colCount,
  );
  const opened: any[] = [];
  const d: any = {
    gc: GC,
    spreadsheet: workbook,
    getWorkbook: () => workbook,
    invalidate: () => undefined,
    showDialog: (name: string, data: any) => {
      opened.push({ name, data });
    },
    runUndoable: (command: string, args: any) => {
      d.executeCommand?.(command, args);
    },
    executeCommand: (command: string, args: any) => {
      if (command === 'applyTable') applyTableCell(d, args.data ?? {});
    },
    showMessageBox: () => undefined,
  };
  return { d, sheet, opened };
}

describe('TASK 109 Insert > Table (trial-measured)', () => {
  it('prefills the range editor with the selection verbatim, single cell as one cell', () => {
    const single = makeDesigner({ row: 1, col: 1, rowCount: 1, colCount: 1 });
    showInsertTable(single.d);
    expect(single.opened[0].data.range).toBe('$B$2');
    expect(single.opened[0].data.hasHeaders).toBe(true);
    const wide = makeDesigner({ row: 0, col: 0, rowCount: 5, colCount: 6 });
    showInsertTable(wide.d);
    expect(wide.opened[0].data.range).toBe('$A$1:$F$5');
    expect(wide.opened[0].data.hasHeaders).toBe(true);
    expect(wide.opened[0].data.headers).toBe('Region, Q1, Q2, Q3, Q4, Total');
  });

  it('OK creates the table at the DIALOG range (not the old selection) with the trial defaults', () => {
    const { d, sheet, opened } = makeDesigner({
      row: 12,
      col: 7,
      rowCount: 1,
      colCount: 1,
    });
    showInsertTable(d);
    /* Trial: the dialog's range editor is what the table follows. */
    d.executeCommand('applyTable', {
      data: { ...opened[0].data, range: '$A$1:$F$5' },
    });
    const table = sheet.tables.findByName('Table1') as any;
    expect(table).toBeTruthy();
    expect({ ...table.range() }).toMatchObject({
      row: 0,
      col: 0,
      rowCount: 5,
      colCount: 6,
    });
    expect(table.showHeader()).toBe(true);
    expect(table.bandRows()).toBe(true);
    expect(table.filterButtonVisible(0)).toBe(true);
    expect(table.showFooter()).toBe(false);
    /* Trial-measured: the designer-created table shows the corner resize handle. */
    expect(table.showResizeHandle()).toBe(true);
    expect(table.getStyleName()).toBe('medium2');
  });

  it('a single-cell dialog range makes a 1x1 table, like the trial', () => {
    const { d, sheet, opened } = makeDesigner({
      row: 1,
      col: 1,
      rowCount: 1,
      colCount: 1,
    });
    showInsertTable(d);
    d.executeCommand('applyTable', { data: opened[0].data });
    const table = sheet.tables.findByName('Table1') as any;
    expect({ ...table.range() }).toMatchObject({
      row: 1,
      col: 1,
      rowCount: 1,
      colCount: 1,
    });
  });

  it('the table joins the style cascade (banded rows + header colours resolve through getActualStyle)', () => {
    const { d, sheet, opened } = makeDesigner({
      row: 0,
      col: 0,
      rowCount: 5,
      colCount: 6,
    });
    showInsertTable(d);
    d.executeCommand('applyTable', {
      data: { ...opened[0].data, range: '$A$1:$F$5' },
    });
    /* medium2: first data row banded #ddebf7, the second plain. */
    expect(sheet.getActualStyle(1, 1).backColor).toBe('#dce7f1');
    expect(sheet.getActualStyle(2, 1).backColor).toBeUndefined();
    /* The table header paints white text (trial look), the sample header keeps its fill. */
    sheet.getRange(0, 0, 1, 6).backColor('#dce6f1');
    expect(sheet.getActualStyle(0, 1).foreColor).toBe('white');
    expect(sheet.getActualStyle(0, 1).backColor).toBe('#dce6f1');
  });

  it('structured references evaluate inside and #REF! after Convert to Range', () => {
    const { d, sheet, opened } = makeDesigner({
      row: 0,
      col: 0,
      rowCount: 5,
      colCount: 6,
    });
    sheet.getRange(0, 0, 1, 6).backColor('#dce6f1');
    showInsertTable(d);
    d.executeCommand('applyTable', {
      data: { ...opened[0].data, range: '$A$1:$F$5' },
    });
    sheet.setFormula(1, 7, '=SUM(Table1[Q1])');
    expect(sheet.getValue(1, 7)).toBe(395);
    expect(sheet.getActualStyle(0, 1).foreColor).toBe('white');
    /* Convert to Range (measured): the table object is dropped, cells and their own
     * styles stay, structured references break exactly like in the trial. */
    sheet.tables.remove(
      'Table1',
      3 as GC.Spread.Sheets.Tables.TableRemoveOptions,
    );
    const value = sheet.getValue(1, 7) as any;
    expect(value && typeof value === 'object' ? value.error : value).toBe(
      '#REF!',
    );
    expect(sheet.getActualStyle(0, 1).backColor).toBe('#dce6f1');
    expect(sheet.getActualStyle(0, 1).foreColor).toBeUndefined();
    expect(sheet.getActualStyle(2, 1).backColor).toBeUndefined();
  });
});
