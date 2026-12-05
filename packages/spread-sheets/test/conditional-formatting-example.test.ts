import { expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

it('applies the documented conditional formatting example to matching cells', () => {
  const sheet = new GC.Spread.Sheets.Workbook().getActiveSheet();
  const style = new GC.Spread.Sheets.Style();
  style.backColor = 'yellow';
  const rule = sheet.conditionalFormats.addCellValueRule(
    GC.Spread.Sheets.ConditionalFormatting.ComparisonOperators.greaterThan,
    10,
    undefined,
    style,
    [new GC.Spread.Sheets.Range(0, 0, 5, 1)],
  );
  sheet.setValue(0, 0, 11);
  sheet.setValue(1, 0, 10);
  sheet.setValue(5, 0, 11);
  expect(sheet.conditionalFormats.getRules(0, 0)).toEqual([rule]);
  expect(sheet.getActualStyle(0, 0).backColor).toBe('yellow');
  expect(sheet.getActualStyle(1, 0).backColor).not.toBe('yellow');
  expect(sheet.getActualStyle(5, 0).backColor).not.toBe('yellow');
});
