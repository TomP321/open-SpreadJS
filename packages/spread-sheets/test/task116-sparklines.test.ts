/**
 * TASK 116 (measured black-box on the running trial, apps/designer-compare 5188, `?platform=win`):
 * the sparkline OBJECT STATE an Italian user ends up with after Insert ▸ Sparklines and the
 * Sparkline tab (Tipo / Mostra / Stile / Gruppo):
 *  - `SparklineSetting.options` carries 25 keys (the trial adds an internal `_ps` snapshot on
 *    top, which is not part of the public shape); the visible defaults are
 *    `lineWeight 1`, `seriesColor/markersColor #244062`, `highMarkerColor/lowMarkerColor "Blue"`,
 *    `negativeColor "Brown"`, `firstMarkerColor/lastMarkerColor #95b3d7`, `axisColor "black"`,
 *    plus the group axis extent sentinels `groupMaxValue = -MAX_VALUE`,
 *    `groupMinValue = +MAX_VALUE`.
 * - A fresh setting serializes as ONLY those two extent keys
 *    (`{"groupMaxValue":-1.7976931348623157e308,"groupMinValue":1.7976931348623157e308}`).
 *  - `sparkline.toJSON()` is `{row, col, data:{row, rowCount, col, colCount}, orientation}`
 *    (no `sheetName` for a same-sheet range), and the group JSON is
 *    `{setting, sparklineType, sparklines:[…]}` under the sheet key `sparklineGroups`.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const SL = () => (GC as any).Spread.Sheets.Sparklines;

function setup(): any {
  const workbook = new GC.Spread.Sheets.Workbook();
  const sheet: any = workbook.getActiveSheet();
  sheet.name('Data');
  ['Region', 'Q1', 'Q2', 'Q3', 'Q4', 'Total'].forEach((text, c) =>
    sheet.setValue(0, c, text),
  );
  const rows = [
    ['North', 120, 135, 150, 165],
    ['South', 90, 105, 95, 125],
    ['East', 75, 80, 90, 100],
  ];
  rows.forEach((row, r) =>
    row.forEach((value, c) => sheet.setValue(r + 1, c, value)),
  );
  return sheet;
}

describe('TASK 116 sparkline state (trial measurements)', () => {
  it('line/column/win-loss types and the trial option defaults', () => {
    const sheet = setup();
    const line = sheet.setSparkline(
      1,
      6,
      'B2:E2',
      SL().DataOrientation.horizontal,
      SL().SparklineType.line,
      new (SL().SparklineSetting)(),
    );
    const column = sheet.setSparkline(
      2,
      6,
      'B3:E3',
      SL().DataOrientation.horizontal,
      SL().SparklineType.column,
      new (SL().SparklineSetting)(),
    );
    const winloss = sheet.setSparkline(
      3,
      6,
      'B4:E4',
      SL().DataOrientation.horizontal,
      SL().SparklineType.winloss,
      new (SL().SparklineSetting)(),
    );
    expect([
      line.sparklineType(),
      column.sparklineType(),
      winloss.sparklineType(),
    ]).toEqual([0, 1, 2]);
    const options = line.setting().options;
    expect(Object.keys(options).length).toBe(25); // 23 painted options + the two group extents
    expect(options.lineWeight).toBe(1);
    expect(options.seriesColor).toBe('#244062');
    expect(options.markersColor).toBe('#244062');
    expect(options.highMarkerColor).toBe('Blue');
    expect(options.lowMarkerColor).toBe('Blue');
    expect(options.negativeColor).toBe('Brown');
    expect(options.firstMarkerColor).toBe('#95b3d7');
    expect(options.lastMarkerColor).toBe('#95b3d7');
    expect(options.axisColor).toBe('black');
    expect(options.groupMaxValue).toBe(-Number.MAX_VALUE);
    expect(options.groupMinValue).toBe(Number.MAX_VALUE);
  });

  it('serializes like the trial: setting extent, sparkline keys, group wrapper', () => {
    const sheet = setup();
    const spark = sheet.setSparkline(
      1,
      6,
      'B2:E2',
      SL().DataOrientation.horizontal,
      SL().SparklineType.line,
      new (SL().SparklineSetting)(),
    );
    const setting = spark.setting();
    expect(Object.keys(setting.toJSON())).toEqual([
      'groupMaxValue',
      'groupMinValue',
    ]);
    expect(setting.toJSON().groupMaxValue).toBe(-1.7976931348623157e308);
    expect(Object.keys(spark.toJSON())).toEqual([
      'row',
      'col',
      'data',
      'orientation',
    ]);
    expect(Object.keys(spark.toJSON().data)).toEqual([
      'row',
      'rowCount',
      'col',
      'colCount',
    ]);
    expect(spark.toJSON()).toEqual({
      row: 1,
      col: 6,
      data: { row: 1, rowCount: 1, col: 1, colCount: 4 },
      orientation: 1,
    });
    const group = spark.group();
    expect(Object.keys(group.toJSON())).toEqual([
      'setting',
      'sparklineType',
      'sparklines',
    ]);
    const entry = sheet.toJSON().sparklineGroups[0];
    expect(entry.sparklineType).toBe(0);
    expect(entry.sparklines[0].row).toBe(1);
    // Markers toggled through the Sparkline tab land in the group setting (trial JSON).
    const options = group.setting.options;
    options.showMarkers = true;
    options.showHigh = true;
    options.markersColor = '#ff0000';
    const json = sheet.toJSON().sparklineGroups[0].setting;
    expect(json).toMatchObject({
      showMarkers: true,
      showHigh: true,
      markersColor: '#ff0000',
    });
    expect(json.groupMinValue).toBe(Number.MAX_VALUE);
  });
});
