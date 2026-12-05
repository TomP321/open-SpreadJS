import { expect, it } from 'vitest';
import * as GC from '@mescius/spread-sheets';
import * as chartsAddon from '@sheetsmith/spread-sheets-charts';

const { Workbook, Charts } = GC.Spread.Sheets;

it('creates and removes a chart through the typed core after importing the public add-in', () => {
  expect(Object.keys(chartsAddon)).toEqual([]);
  const workbook = new Workbook();
  try {
    const sheet = workbook.getActiveSheet();
    sheet.setArray(0, 0, [
      ['Region', 'Units'],
      ['North', 1200],
      ['South', 900],
    ]);
    const chart = sheet.charts.add(
      'Sales',
      Charts.ChartType.columnClustered,
      140,
      10,
      260,
      140,
      'A1:B3',
    );
    expect(chart.name()).toBe('Sales');
    expect(chart.chartType()).toBe(Charts.ChartType.columnClustered);
    expect(chart.x()).toBe(140);
    expect(chart.width()).toBe(260);
    expect(sheet.charts.get('Sales')).toBe(chart);
    expect(sheet.charts.all()).toEqual([chart]);
    expect(() =>
      sheet.charts.add(
        'Sales',
        Charts.ChartType.columnClustered,
        140,
        10,
        260,
        140,
        'A1:B3',
      ),
    ).toThrow("The name of the chart 'Sales' already exists");
    sheet.charts.remove('Sales');
    expect(sheet.charts.get('Sales')).toBeNull();
    expect(sheet.charts.all()).toEqual([]);
  } finally {
    workbook.destroy();
  }
});
