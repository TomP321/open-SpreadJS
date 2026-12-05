import { expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const { Worksheet, Style, Tables } = GC.Spread.Sheets;
const { TableRemoveOptions } = Tables;

it.each([
  { options: TableRemoveOptions.none, keepData: false, keepStyle: false },
  { options: TableRemoveOptions.keepData, keepData: true, keepStyle: false },
  { options: TableRemoveOptions.keepStyle, keepData: false, keepStyle: true },
  {
    options: TableRemoveOptions.keepData | TableRemoveOptions.keepStyle,
    keepData: true,
    keepStyle: true,
  },
])(
  'preserves exactly the requested data and style on table removal ($options)',
  ({ options, keepData, keepStyle }) => {
    const sheet = new Worksheet('Sales');
    const table = sheet.tables.add('Sales', 1, 2, 4, 2);
    sheet.setValue(2, 2, 42);
    const style = new Style();
    style.backColor = 'orange';
    sheet.setStyle(2, 2, style);
    expect(sheet.tables.remove(table, options)).toBe(table);
    expect(sheet.tables.findByName('Sales')).toBeNull();
    expect(sheet.getValue(2, 2)).toBe(keepData ? 42 : null);
    expect(sheet.getStyle(2, 2)?.backColor).toBe(
      keepStyle ? 'orange' : undefined,
    );
  },
);
