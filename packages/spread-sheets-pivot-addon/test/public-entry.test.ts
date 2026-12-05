import { expect, it } from 'vitest';
import * as GC from '@mescius/spread-sheets';
import * as pivotAddon from '@sheetsmith/spread-sheets-pivot-addon';

const { Pivot } = GC.Spread;

it('summarizes and refreshes sales using the actual pivot content range', () => {
  expect(Object.keys(pivotAddon)).toEqual([]);
  const workbook = new GC.Spread.Sheets.Workbook();
  try {
    const sheet = workbook.getActiveSheet();
    sheet.setArray(0, 0, [
      ['Region', 'Amount'],
      ['East', 10],
      ['West', 20],
      ['East', 5],
    ]);
    sheet.tables.add('Sales', 0, 0, 4, 2);
    const pivot = sheet.pivotTables.add(
      'RegionalTotals',
      'Sales',
      0,
      4,
      Pivot.PivotTableLayoutType.compact,
      'Medium2',
    );
    pivot.add('Region', 'Region', Pivot.PivotTableFieldType.rowField);
    pivot.add(
      'Amount',
      'Sum of Amount',
      Pivot.PivotTableFieldType.valueField,
      GC.Pivot.SubtotalType.sum,
    );
    expect(sheet.pivotTables.get('RegionalTotals')).toBe(pivot);
    expect(sheet.pivotTables.all()).toEqual([pivot]);

    const range = pivot.getRange();
    expect(range.page).toBeNull();
    expect(range.content).toMatchObject({
      row: 1,
      col: 4,
      rowCount: 4,
      colCount: 2,
    });
    const content = range.content;
    if (!content) throw new Error('Pivot content is unavailable');
    expect(sheet.getArray(0, 4, 1, 2)).toEqual([[null, null]]);
    expect(
      sheet.getArray(
        content.row,
        content.col,
        content.rowCount,
        content.colCount,
      ),
    ).toEqual([
      ['Row Labels', 'Sum of Amount'],
      ['East', 15],
      ['West', 20],
      ['Grand Total', 35],
    ]);
    sheet.setValue(1, 1, 40);
    pivot.refresh();
    expect(pivot.getRange().content).toMatchObject(content);
    expect(
      sheet.getArray(
        content.row,
        content.col,
        content.rowCount,
        content.colCount,
      ),
    ).toEqual([
      ['Row Labels', 'Sum of Amount'],
      ['East', 45],
      ['West', 20],
      ['Grand Total', 65],
    ]);

    sheet.pivotTables.remove('RegionalTotals');
    expect(sheet.pivotTables.get('RegionalTotals')).toBeUndefined();
    expect(sheet.pivotTables.all()).toEqual([]);
  } finally {
    workbook.destroy();
  }
});
