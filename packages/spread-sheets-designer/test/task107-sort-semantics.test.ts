/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 107 item 2 (probe D, `.probe/t107/sort2.js` on the trial, Data tab Sort A-Z):
 * the trial strips the first row of the SELECTED range as a header only when the range has
 * more than one row AND every cell of that row is a non-empty string. A 1-row selection —
 * the header row alone, or one text cell inside the block — is sorted as data and the
 * recorded `getSortState()` keeps `rowCount:1`. The recorded condition's `index` is the
 * absolute active column, not a range-relative one.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '@mescius/spread-sheets';
import { applyBuiltin } from '../lib/commands/actions.ts';

const DATA = [
  ['Region', 'Q1', 'Q2', 'Q3', 'Q4', 'Total'],
  ['North', 120, 135, 150, 165, 570],
  ['South', 90, 105, 95, 125, 415],
  ['East', 75, 80, 90, 100, 345],
  ['West', 110, 115, 105, 130, 460],
];

function makeDesigner(): { d: any; sheet: any } {
  const workbook = new GC.Spread.Sheets.Workbook();
  const sheet = workbook.getActiveSheet();
  DATA.forEach((row, r) =>
    row.forEach((value, c) => sheet.setValue(r, c, value)),
  );
  const d = {
    gc: GC,
    spreadsheet: workbook,
    getWorkbook: () => workbook,
    invalidate: () => undefined,
  };
  return { d, sheet };
}

const columnA = (sheet: any): unknown[] =>
  [0, 1, 2, 3, 4].map((r) => sheet.getValue(r, 0));
const stateOf = (sheet: any): Record<string, unknown> =>
  JSON.parse(JSON.stringify(sheet.getSortState()));

describe('Data tab Sort A-Z / Z-A header semantics', () => {
  it('a single text cell selection sorts nothing and records the selection itself', () => {
    const { d, sheet } = makeDesigner();
    sheet.setSelection(1, 0, 1, 1);
    applyBuiltin(d as never, 'sortAZData', {});
    expect(stateOf(sheet)).toMatchObject({
      row: 1,
      col: 0,
      rowCount: 1,
      colCount: 1,
      byRow: true,
      sortConditions: [{ index: 0, ascending: true }],
    });
    expect(columnA(sheet)).toEqual([
      'Region',
      'North',
      'South',
      'East',
      'West',
    ]);
  });

  it('the header row alone is sorted as data (no header strip of a 1-row range)', () => {
    const { d, sheet } = makeDesigner();
    sheet.setSelection(0, 0, 1, 6);
    applyBuiltin(d as never, 'sortAZData', {});
    expect(stateOf(sheet)).toMatchObject({
      row: 0,
      col: 0,
      rowCount: 1,
      colCount: 6,
    });
    expect(columnA(sheet)).toEqual([
      'Region',
      'North',
      'South',
      'East',
      'West',
    ]);
  });

  it('the whole block sorts the body rows under the header and records the body range', () => {
    const { d, sheet } = makeDesigner();
    sheet.setSelection(0, 0, 5, 6);
    applyBuiltin(d as never, 'sortAZData', {});
    expect(stateOf(sheet)).toMatchObject({
      row: 1,
      col: 0,
      rowCount: 4,
      colCount: 6,
      sortConditions: [{ index: 0, ascending: true }],
    });
    expect(columnA(sheet)).toEqual([
      'Region',
      'East',
      'North',
      'South',
      'West',
    ]);
  });

  it('header plus one column keeps colCount 1 and sorts the body', () => {
    const { d, sheet } = makeDesigner();
    sheet.setSelection(0, 0, 5, 1);
    applyBuiltin(d as never, 'sortZAData', {});
    expect(stateOf(sheet)).toMatchObject({
      row: 1,
      col: 0,
      rowCount: 4,
      colCount: 1,
      sortConditions: [{ index: 0, ascending: false }],
    });
    expect(columnA(sheet)).toEqual([
      'Region',
      'West',
      'South',
      'North',
      'East',
    ]);
  });

  it('a selection whose first row holds numbers is not header-stripped', () => {
    const { d, sheet } = makeDesigner();
    sheet.setSelection(1, 1, 4, 5);
    applyBuiltin(d as never, 'sortAZData', {});
    expect(stateOf(sheet)).toMatchObject({
      row: 1,
      col: 1,
      rowCount: 4,
      colCount: 5,
      sortConditions: [{ index: 1, ascending: true }],
    });
    // The trial sorts the SELECTED columns only: the region names outside the selection keep
    // their rows, the numeric band is reordered by Q1 (75, 90, 110, 120).
    expect(columnA(sheet)).toEqual([
      'Region',
      'North',
      'South',
      'East',
      'West',
    ]);
    expect([1, 2, 3, 4].map((r) => sheet.getValue(r, 1))).toEqual([
      75, 90, 110, 120,
    ]);
  });

  it('a 2x2 block inside the table sorts both of its rows (mixed first row)', () => {
    const { d, sheet } = makeDesigner();
    sheet.setSelection(1, 0, 2, 2);
    applyBuiltin(d as never, 'sortAZData', {});
    expect(stateOf(sheet)).toMatchObject({
      row: 1,
      col: 0,
      rowCount: 2,
      colCount: 2,
    });
    expect([sheet.getValue(1, 0), sheet.getValue(2, 0)]).toEqual([
      'North',
      'South',
    ]);
  });
});
