import { expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const { Workbook, Range, Search, Fill } = GC.Spread.Sheets;

it('does not restrict the scan to rowEnd and columnEnd with the blockRange flag', () => {
  const sheet = new Workbook().getActiveSheet();
  sheet.setValue(2, 3, 'Total');
  const condition = new Search.SearchCondition();
  condition.searchString = 'total';
  condition.searchFlags =
    Search.SearchFlags.blockRange | Search.SearchFlags.ignoreCase;
  condition.rowStart = 0;
  condition.columnStart = 0;
  condition.rowEnd = 1;
  condition.columnEnd = 1;
  expect(sheet.search(condition)).toMatchObject({
    foundRowIndex: 2,
    foundColumnIndex: 3,
    foundSheetIndex: -1,
    searchFoundFlag: Search.SearchFoundFlags.cellText,
    foundString: 'Total',
  });
});

it('exposes date-unit identifiers without claiming support for calendar-unit fill', () => {
  expect([
    Fill.FillDateUnit.day,
    Fill.FillDateUnit.weekday,
    Fill.FillDateUnit.month,
    Fill.FillDateUnit.year,
  ]).toEqual([0, 1, 2, 3]);
  const sheet = new Workbook().getActiveSheet();
  const seed = new Date(2024, 0, 10);
  sheet.setValue(0, 0, seed);
  sheet.setValue(1, 0, new Date(2024, 0, 12));
  sheet.fillAuto(new Range(0, 0, 2, 1), new Range(0, 0, 3, 1), {
    fillType: Fill.FillType.date,
    series: Fill.FillSeries.column,
    direction: Fill.FillDirection.down,
  });
  expect([
    sheet.getValue(0, 0),
    sheet.getValue(1, 0),
    sheet.getValue(2, 0),
  ]).toEqual([seed, seed, seed]);
});

it('distinguishes the auto fill command from Worksheet.fillAuto', () => {
  const workbook = new Workbook();
  const sheet = workbook.getActiveSheet();
  const seed = new Range(0, 0, 2, 1);
  sheet.setValue(0, 0, 2);
  sheet.setValue(1, 0, 4);
  const before = workbook.undoManager().getUndoStack().length;
  expect(
    workbook.commandManager().execute({
      cmd: 'fill',
      sheetName: sheet.name(),
      startRange: seed,
      fillRange: new Range(2, 0, 2, 1),
      autoFillType: Fill.AutoFillType.auto,
      fillDirection: Fill.FillDirection.down,
    }),
  ).toBe(true);
  expect([sheet.getValue(2, 0), sheet.getValue(3, 0)]).toEqual([null, null]);
  expect(workbook.undoManager().getUndoStack()).toHaveLength(before + 1);
  sheet.fillAuto(seed, new Range(0, 0, 4, 1), {
    fillType: Fill.FillType.auto,
    series: Fill.FillSeries.column,
    direction: Fill.FillDirection.down,
  });
  expect([sheet.getValue(2, 0), sheet.getValue(3, 0)]).toEqual([6, 8]);
});
