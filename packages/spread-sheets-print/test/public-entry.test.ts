import { expect, it } from 'vitest';
import * as GC from '@mescius/spread-sheets';
import * as printAddon from '@sheetsmith/spread-sheets-print';

it('configures and paginates the README sheet through the public package entry', () => {
  expect(Object.keys(printAddon)).toEqual([]);
  const workbook = new GC.Spread.Sheets.Workbook();
  try {
    const sheet = workbook.getActiveSheet();
    sheet.setArray(0, 0, [
      ['Item', 'Qty'],
      ['Pen', 3],
      ['Pad', 2],
      ['Ruler', 1],
    ]);
    const settings = new GC.Spread.Sheets.Print.PrintInfo();
    settings.showGridLine(true);
    sheet.printInfo(settings);
    sheet.setRowPageBreak(2, true);

    const currentSettings: unknown = sheet.printInfo();
    expect(currentSettings).toBeInstanceOf(GC.Spread.Sheets.Print.PrintInfo);
    if (!(currentSettings instanceof GC.Spread.Sheets.Print.PrintInfo)) {
      throw new Error('Expected sheet print settings');
    }
    expect(currentSettings.showGridLine()).toBe(true);
    expect(sheet.getRowPageBreak(2)).toBe(true);
    expect(workbook.pageInfo(0)).toEqual({
      pages: [
        { row: 0, column: 0, rowCount: 2, columnCount: 2 },
        { row: 2, column: 0, rowCount: 2, columnCount: 2 },
      ],
    });

    sheet.setRowPageBreak(2, false);
    expect(sheet.getRowPageBreak(2)).toBe(false);
    expect(workbook.pageInfo(0)).toEqual({
      pages: [{ row: 0, column: 0, rowCount: 4, columnCount: 2 }],
    });
  } finally {
    workbook.destroy();
  }
});

it('rejects an invalid sheet index before starting the print pipeline', () => {
  const workbook = new GC.Spread.Sheets.Workbook();
  try {
    expect(() => workbook.print(workbook.getSheetCount())).toThrow(
      /Invalid\s+sheet index/,
    );
  } finally {
    workbook.destroy();
  }
});
