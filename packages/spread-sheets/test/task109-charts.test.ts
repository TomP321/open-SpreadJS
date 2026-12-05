/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 109 (charts as a user): a chart moved to another sheet keeps plotting its
 * ORIGINAL source — the reference grammar already accepts the trial's qualified
 * `Sheet1!$A$1:$C$4` form, but `parseRanges` used to drop the sheet name and every
 * series read fell back to the CHART's sheet (the moved chart plotted the empty
 * target sheet). A qualified rect now resolves through the workbook (refs.ts
 * `Rect.sheet` + data.ts `readRect`), and `Chart._normalizedDataRange()` /
 * `_rebuildSpace()` keep the qualification on rebuild.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { parseRanges } from '../lib/features/charts/refs.ts';
import {
  resolveRefValues,
  resolveRefCategories,
} from '../lib/features/charts/data.ts';

describe('TASK 109 cross-sheet chart references', () => {
  it('parseRanges carries the sheet name of a qualified reference', () => {
    const [rect] = parseRanges("'My Data'!$A$1:$C$3,$G$2");
    expect(rect.sheet).toBe('My Data');
    expect(parseRanges('$B$2')[0].sheet).toBeUndefined();
  });

  it('series resolution reads the named sheet, not the chart sheet', () => {
    const workbook = new GC.Spread.Sheets.Workbook();
    const src = workbook.getActiveSheet() as any;
    workbook.addSheet(1);
    const other = workbook.getSheet(1) as any;
    src.setValue(1, 1, 120);
    src.setValue(2, 1, 90);
    src.setValue(3, 1, 75);
    src.setValue(1, 0, 'North');
    src.setValue(2, 0, 'South');
    src.setValue(3, 0, 'East');
    expect(resolveRefValues(other, `${src.name()}!$B$2:$B$4`, 0)).toEqual([
      120, 90, 75,
    ]);
    expect(resolveRefCategories(other, `${src.name()}!$A$2:$A$4`)).toEqual([
      'North',
      'South',
      'East',
    ]);
    // Unqualified refs still read the passed sheet.
    expect(resolveRefValues(src, '$B$2:$B$4', 0)).toEqual([120, 90, 75]);
  });

  it('a chart built from a qualified dataRange keeps the qualification through rebuilds', () => {
    const workbook = new GC.Spread.Sheets.Workbook();
    const source = workbook.getActiveSheet() as any;
    workbook.addSheet(1);
    const target = workbook.getSheet(1) as any;
    const rows = [
      ['Region', 'Q1'],
      ['North', 120],
      ['South', 90],
    ];
    rows.forEach((row, r) => row.forEach((v, c) => source.setValue(r, c, v)));
    const chart = target.charts.add(
      'Chart 1',
      GC.Spread.Sheets.Charts.ChartType.columnClustered,
      0,
      0,
      480,
      300,
      `${source.name()}!$A$1:$B$3`,
    );
    const series = (chart as any).series().get();
    expect(series[0].yValues).toContain(`${source.name()}!`);
    expect((series[0].yValues || '').startsWith('Sheet2!')).toBe(false); // not re-qualified to the chart sheet
  });
});
