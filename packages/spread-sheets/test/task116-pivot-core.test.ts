/**
 * TASK 116 (measured black-box on the running trial, apps/designer-compare 5188):
 *  - `pivotTables.add(name, source, row, col)` without a layout type defaults to
 *    OUTLINE (trial `layoutType()` -> 1, JSON compact:false / outline:true).
 *  - A row field with no data field still lays out labels: corner = the field name
 *    for a single row field, item labels, and the Grand Total line — not a blank area.
 *  - "Show value as" percent modes write raw ratios into the cells (East 75 of 395 ->
 *    0.1899...), Grand Total shows 1, and NOTHING else changes: the trial leaves the cell
 *    formatter unset and its `dataFields` entry carries `showDataAs:"percentOfTotal"`.
 *    (Round 2 believed the trial adds a default "0.00%"; the re-measurement disproves it.)
 *  - A number format on pivot values comes from `setStyle(pivotArea, style)`: the trial writes
 *    the formatter onto the matching value cells (`75.00`) and serializes the area style.
 * Each expectation quotes the trial observation recorded in docs/STATUS.md (TASK 116).
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const DATA = [
  ['Region', 'Q1', 'Q2'],
  ['North', 120, 10],
  ['South', 90, 20],
  ['East', 75, 30],
  ['West', 110, 40],
];

function setup(): { sheet: any; pivot: any } {
  const workbook = new GC.Spread.Sheets.Workbook();
  const sheet: any = workbook.getActiveSheet();
  sheet.name('Data');
  DATA.forEach((row, r) =>
    row.forEach((value, c) => sheet.setValue(r, c, value)),
  );
  sheet.tables.add('Source1', 0, 0, DATA.length, 3, undefined, {
    showHeader: true,
  });
  return { sheet, pivot: undefined as any };
}

const P = () => (GC as any).Spread.Pivot;

describe('TASK 116: trial default layout', () => {
  it('add() without a layout type is outline (trial layoutType() === 1)', () => {
    const { sheet } = setup();
    sheet.pivotTables.add('P1', 'Source1', 6, 1);
    const pivot = sheet.pivotTables.get('P1');
    expect(pivot.layoutType()).toBe(P().PivotTableLayoutType.outline);
    const entry = (sheet.parent.toJSON().sheets.Data.pivotTables as any[])[0];
    expect(entry.compact).toBe(false);
    expect(entry.outline).toBe(true);
  });

  it('an explicit compact layout is kept (drop-in callers pin it)', () => {
    const { sheet } = setup();
    sheet.pivotTables.add(
      'P1',
      'Source1',
      6,
      1,
      P().PivotTableLayoutType.compact,
    );
    expect(sheet.pivotTables.get('P1').layoutType()).toBe(
      P().PivotTableLayoutType.compact,
    );
  });
});

describe('TASK 116: row field without a data field', () => {
  it('lays out the label axis + Grand Total (trial: Region, East..West, Grand Total)', () => {
    const { sheet } = setup();
    sheet.pivotTables.add('P1', 'Source1', 8, 1);
    const pivot = sheet.pivotTables.get('P1');
    pivot.add('Region', 'Region', P().PivotTableFieldType.rowField);
    const column = [7, 8, 9, 10, 11, 12, 13].map(
      (r) => sheet.getValue(r, 1) ?? '',
    );
    expect(column).toEqual([
      '',
      'Region',
      'East',
      'North',
      'South',
      'West',
      'Grand Total',
    ]);
    // No stray value columns: the columns right of the labels stay empty.
    for (let r = 8; r <= 13; r++) expect(sheet.getValue(r, 2) ?? '').toBe('');
  });

  it('two row fields collapse under "Row Labels" (trial header rule)', () => {
    const { sheet } = setup();
    sheet.pivotTables.add('P1', 'Source1', 8, 1);
    const pivot = sheet.pivotTables.get('P1');
    pivot.add('Region', 'Region', P().PivotTableFieldType.rowField);
    pivot.add('Q2', 'Q2', P().PivotTableFieldType.rowField);
    expect(sheet.getValue(8, 1)).toBe('Row Labels');
  });

  it('a pivot with no fields keeps the blank placeholder area (fresh report)', () => {
    const { sheet } = setup();
    sheet.pivotTables.add('P1', 'Source1', 8, 1);
    for (let r = 8; r < 12; r++)
      for (let c = 1; c < 4; c++) expect(sheet.getValue(r, c) ?? '').toBe('');
  });
});

describe('TASK 116: show value as', () => {
  it('% of Grand Total stores the raw ratio and leaves the cell format alone (trial)', () => {
    const { sheet } = setup();
    sheet.pivotTables.add('P1', 'Source1', 8, 1);
    const pivot = sheet.pivotTables.get('P1');
    pivot.add('Region', 'Region', P().PivotTableFieldType.rowField);
    pivot.add(
      'Q1',
      'Sum of Q1',
      P().PivotTableFieldType.valueField,
      P().SubtotalType.sum,
    );
    pivot.showDataAs('Sum of Q1', { showDataAs: 1 } as any);
    const round = (v: unknown) => Math.round(Number(v) * 10000) / 10000;
    expect(round(sheet.getValue(9, 2))).toBe(0.1899); // East 75 / 395 — the trial's exact ratio
    expect(round(sheet.getValue(10, 2))).toBe(0.3038); // North 120 / 395
    expect(round(sheet.getValue(13, 2))).toBe(1); // Grand Total -> the trial shows 1 (no percent format)
    // Trial re-measurement (round 3): `showDataAs` does NOT attach a number format — the value
    // cells keep their General formatter and the grid shows the raw ratio (`0.189873`).
    expect(sheet.getCell(9, 2).formatter() ?? 'General').not.toBe('0.00%');
    expect(sheet.getCell(9, 2).text()).toBe(String(sheet.getValue(9, 2)));
  });

  it('% of Row Total (mode 2) divides by that measure total in the same row (trial: 1)', () => {
    const { sheet } = setup();
    sheet.pivotTables.add('P1', 'Source1', 8, 1);
    const pivot = sheet.pivotTables.get('P1');
    pivot.add('Region', 'Region', P().PivotTableFieldType.rowField);
    pivot.add(
      'Q1',
      'Sum of Q1',
      P().PivotTableFieldType.valueField,
      P().SubtotalType.sum,
    );
    pivot.add(
      'Q2',
      'Sum of Q2',
      P().PivotTableFieldType.valueField,
      P().SubtotalType.sum,
    );
    pivot.showDataAs('Sum of Q2', { showDataAs: 2 } as any);
    // Trial grid (two row fields North/South + Sub): every single-item row, subtotal and
    // Grand Total cell of the measure shows 1 under % of Row Total.
    for (const row of [9, 10, 11, 12])
      expect(Math.round(Number(sheet.getValue(row, 3)))).toBe(1);
    expect(Math.round(Number(sheet.getValue(13, 3)))).toBe(1);
  });

  it('% of Column Total (mode 3) divides by that measure total in the same column', () => {
    const { sheet } = setup();
    sheet.pivotTables.add('P1', 'Source1', 8, 1);
    const pivot = sheet.pivotTables.get('P1');
    pivot.add('Region', 'Region', P().PivotTableFieldType.rowField);
    pivot.add(
      'Q1',
      'Sum of Q1',
      P().PivotTableFieldType.valueField,
      P().SubtotalType.sum,
    );
    pivot.add(
      'Q2',
      'Sum of Q2',
      P().PivotTableFieldType.valueField,
      P().SubtotalType.sum,
    );
    pivot.showDataAs('Sum of Q2', { showDataAs: 3 } as any);
    const east = Math.round(Number(sheet.getValue(9, 3)) * 10000000) / 10000000;
    expect(east).toBe(0.3); // East 30 / (10 + 20 + 30 + 40) — the trial's mode-3 rule (80/435 there)
  });

  it('showDataAs is carried in the JSON dataFields entry with the trial name', () => {
    const { sheet } = setup();
    sheet.pivotTables.add('P1', 'Source1', 8, 1);
    const pivot = sheet.pivotTables.get('P1');
    pivot.add('Region', 'Region', P().PivotTableFieldType.rowField);
    pivot.add(
      'Q1',
      'Sum of Q1',
      P().PivotTableFieldType.valueField,
      P().SubtotalType.sum,
    );
    pivot.showDataAs('Sum of Q1', { showDataAs: 1 } as any);
    const entry = (sheet.parent.toJSON().sheets.Data.pivotTables as any[])[0];
    expect(entry.dataFields[0].showDataAs).toBe('percentOfTotal');
  });

  it('clearing the show-as restores the raw values', () => {
    const { sheet } = setup();
    sheet.pivotTables.add('P1', 'Source1', 8, 1);
    const pivot = sheet.pivotTables.get('P1');
    pivot.add('Region', 'Region', P().PivotTableFieldType.rowField);
    pivot.add(
      'Q1',
      'Sum of Q1',
      P().PivotTableFieldType.valueField,
      P().SubtotalType.sum,
    );
    pivot.showDataAs('Sum of Q1', { showDataAs: 1 } as any);
    pivot.showDataAs('Sum of Q1', null as any);
    expect(sheet.getValue(9, 2)).toBe(75);
    expect(sheet.getCell(9, 2).formatter() ?? 'General').not.toBe('0.00%');
  });

  it('setStyle(pivotArea, style) paints the trial number format on the measure cells', () => {
    const { sheet } = setup();
    sheet.pivotTables.add('P1', 'Source1', 8, 1);
    const pivot = sheet.pivotTables.get('P1');
    pivot.add('Region', 'Region', P().PivotTableFieldType.rowField);
    pivot.add(
      'Q1',
      'Sum of Q1',
      P().PivotTableFieldType.valueField,
      P().SubtotalType.sum,
    );
    const style = new GC.Spread.Sheets.Style();
    style.formatter = '#,##0.00';
    // The trial's area shape (its own serialization): data: [{field, subtotalTypes:[8]}].
    pivot.setStyle(
      [
        {
          row: [],
          col: [],
          data: [{ field: 'Sum of Q1', subtotalTypes: [P().SubtotalType.sum] }],
        },
      ] as any,
      style,
    );
    expect(sheet.getCell(9, 2).formatter()).toBe('#,##0.00');
    expect(sheet.getCell(9, 2).text()).toBe('75.00');
    expect(sheet.getCell(13, 2).text()).toBe('395.00'); // the Grand Total cell of the measure
    expect(sheet.getCell(9, 1).formatter() ?? '').not.toBe('#,##0.00'); // labels keep General
    // Round-trip: the area style is serialized and restored (trial `styles` key).
    const info = pivot.serialize();
    expect(JSON.stringify(info).includes('#,##0.00')).toBe(true);
  });
});
