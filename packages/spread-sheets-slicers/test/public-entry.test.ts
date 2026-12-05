import { expect, it } from 'vitest';
import * as GC from '@mescius/spread-sheets';
import * as slicersAddon from '@sheetsmith/spread-sheets-slicers';

const { Workbook, Slicers } = GC.Spread.Sheets;

it('creates a table slicer and filters worksheet rows through the typed public entry', () => {
  expect(Object.keys(slicersAddon)).toEqual([]);
  const workbook = new Workbook();
  try {
    const sheet = workbook.getActiveSheet();
    sheet.setArray(0, 0, [
      ['Region', 'Amount'],
      ['East', 10],
      ['West', 20],
      ['East', 30],
    ]);
    const table = sheet.tables.add('Sales', 0, 0, 4, 2);
    const slicer = sheet.slicers.add('Regions', 'Sales', 'Region');
    expect(slicer.sourceName()).toBe('Region');
    expect(slicer.captionName()).toBe('Region');
    slicer.captionName('Sales regions');
    slicer.width(220);
    expect(slicer.captionName()).toBe('Sales regions');
    expect(slicer.width()).toBe(220);
    expect(sheet.slicers.get('Regions')).toBe(slicer);
    expect(sheet.slicers.all('Sales', 'Region')).toEqual([slicer]);

    const data = table.getSlicerData();
    expect(data.getExclusiveData('Region')).toEqual(['East', 'West']);
    const eastIndex = data.getExclusiveData('Region').indexOf('East');
    data.doFilter('Region', { exclusiveRowIndexes: [eastIndex] });
    expect([0, 1, 2, 3].map((row) => sheet.getRowVisible(row))).toEqual([
      true,
      true,
      false,
      true,
    ]);
    data.doUnfilter('Region');
    expect([0, 1, 2, 3].map((row) => sheet.getRowVisible(row))).toEqual([
      true,
      true,
      true,
      true,
    ]);

    sheet.slicers.remove('Regions');
    expect(sheet.slicers.get('Regions')).toBeUndefined();
    expect(sheet.slicers.all()).toEqual([]);
  } finally {
    workbook.destroy();
  }
});

it('binds pivot item and timeline slicers to an existing pivot and rejects missing sources', () => {
  const workbook = new Workbook();
  try {
    const sheet = workbook.getActiveSheet();
    sheet.setArray(0, 0, [
      ['Region', 'Date', 'Amount'],
      ['East', new Date(2025, 0, 1), 10],
      ['West', new Date(2025, 1, 1), 20],
    ]);
    sheet.tables.add('Sales', 0, 0, 3, 3);
    sheet.pivotTables.add(
      'Summary',
      'Sales',
      5,
      5,
      GC.Spread.Pivot.PivotTableLayoutType.compact,
      'Medium2',
    );
    const region = sheet.slicers.add(
      'Regions',
      'Summary',
      'Region',
      undefined,
      Slicers.SlicerType.pivotTable,
    );
    const timeline = sheet.slicers.add(
      'Dates',
      'Summary',
      'Date',
      undefined,
      Slicers.SlicerType.pivotTimeline,
    );
    expect(region).toBeInstanceOf(GC.Spread.Pivot.PivotTableItemSlicer);
    expect(timeline).toBeInstanceOf(GC.Spread.Pivot.PivotTableTimelineSlicer);
    expect(region.sourceName()).toBe('Region');
    expect(timeline.sourceName()).toBe('Date');
    expect(sheet.slicers.all('Summary')).toEqual([region, timeline]);
    expect(() => sheet.slicers.add('Missing', 'Absent', 'Region')).toThrow(
      'The table Absent does not exist.',
    );
    expect(() =>
      sheet.slicers.add(
        'Missing',
        'Absent',
        'Region',
        undefined,
        Slicers.SlicerType.pivotTable,
      ),
    ).toThrow('The pivot table Absent does not exist.');
    sheet.slicers.clear();
    expect(sheet.slicers.all()).toEqual([]);
  } finally {
    workbook.destroy();
  }
});
