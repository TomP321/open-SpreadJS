/**
 * Supervisor fix (2026-12-01, user report "sorting a column of numbers and strings shows blanks"):
 * expected orders measured on the 19.2.5 trial (black-box, same calls in the designer-compare page).
 * - sortInfo.index (and RowFilter.sortColumn's col) is a SHEET column, not an offset into the range.
 * - Ascending: numbers and dates (by serial), errors, text (case-insensitive, code-unit order),
 *   booleans (false < true); blank cells are always last, in both directions; ties keep their order.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const SS = GC.Spread.Sheets;
const C = 10;

function sortedColumn(values: unknown[], ascending: boolean): unknown[] {
  const sheet = new SS.Workbook().getActiveSheet();
  values.forEach((value, row) => sheet.setValue(row, C, value));
  sheet.sortRange(0, C, values.length, 1, true, [{ index: C, ascending }]);
  return values.map((_, row) => sheet.getValue(row, C));
}

describe('sortRange value order (trial-probed)', () => {
  it('uses the sheet column named by sortInfo.index', () => {
    const sheet = new SS.Workbook().getActiveSheet();
    ['Region', 'North', 'South', 'East'].forEach((value, row) =>
      sheet.setValue(row, 0, value),
    );
    [5, -2, 10, 3.5].forEach((value, row) => sheet.setValue(row, C, value));
    sheet.sortRange(0, C, 4, 1, true, [{ index: C, ascending: true }]);
    expect([0, 1, 2, 3].map((row) => sheet.getValue(row, C))).toEqual([
      -2, 3.5, 5, 10,
    ]);
    // index 0 is column A even though the range starts at K (the trial sorts K by A's values)
    [5, -2, 10, 3.5].forEach((value, row) => sheet.setValue(row, C, value));
    sheet.sortRange(0, C, 4, 1, true, [{ index: 0, ascending: true }]);
    expect([0, 1, 2, 3].map((row) => sheet.getValue(row, C))).toEqual([
      3.5, -2, 5, 10,
    ]);
  });

  it('sorts numbers', () => {
    expect(sortedColumn([5, -2, 10, 3.5, 0, 100, -7.25], true)).toEqual([
      -7.25, -2, 0, 3.5, 5, 10, 100,
    ]);
    expect(sortedColumn([5, -2, 10, 3.5, 0, 100, -7.25], false)).toEqual([
      100, 10, 5, 3.5, 0, -2, -7.25,
    ]);
  });

  it('sorts text case-insensitively, by code unit, keeping ties in order', () => {
    const words = [
      'banana',
      'Apple',
      'cherry',
      'apple',
      'Banana',
      'zeta',
      'Éclair',
      'eclair',
      'Zulu',
      '10',
      '9',
    ];
    expect(sortedColumn(words, true)).toEqual([
      '10',
      '9',
      'Apple',
      'apple',
      'banana',
      'Banana',
      'cherry',
      'eclair',
      'zeta',
      'Zulu',
      'Éclair',
    ]);
    expect(sortedColumn(words, false)).toEqual([
      'Éclair',
      'Zulu',
      'zeta',
      'eclair',
      'cherry',
      'banana',
      'Banana',
      'Apple',
      'apple',
      '9',
      '10',
    ]);
    expect(sortedColumn(['item10', 'item2', 'item1', 'Item3'], true)).toEqual([
      'item1',
      'item10',
      'item2',
      'Item3',
    ]);
  });

  it('orders numbers, text and booleans', () => {
    const mixed = ['b', 3, 'a', 1, true, '10', 2, false, 'B'];
    expect(sortedColumn(mixed, true)).toEqual([
      1,
      2,
      3,
      '10',
      'a',
      'b',
      'B',
      false,
      true,
    ]);
    expect(sortedColumn(mixed, false)).toEqual([
      true,
      false,
      'b',
      'B',
      'a',
      '10',
      3,
      2,
      1,
    ]);
  });

  it('keeps blank cells last in both directions', () => {
    const values = [3, null, 1, 'x', null, 2, '', 'a'];
    expect(sortedColumn(values, true)).toEqual([
      1,
      2,
      3,
      'a',
      'x',
      null,
      null,
      '',
    ]);
    expect(sortedColumn(values, false)).toEqual([
      'x',
      'a',
      3,
      2,
      1,
      null,
      null,
      '',
    ]);
    // the user's case: a whole column with a few values must not push the text below the empty rows
    const sheet = new SS.Workbook().getActiveSheet();
    ['pera', 5, 'Mela', -2, null, 'banana', 10, '3', 3.5, true].forEach(
      (value, row) => sheet.setValue(row + 3, 7, value),
    );
    sheet.sortRange(0, 7, sheet.getRowCount(), 1, true, [
      { index: 7, ascending: true },
    ]);
    expect(
      [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((row) => sheet.getValue(row, 7)),
    ).toEqual([-2, 3.5, 5, 10, '3', 'banana', 'Mela', 'pera', true, null]);
  });

  it('puts dates with numbers and errors between numbers and text', () => {
    const sheet = new SS.Workbook().getActiveSheet();
    sheet.setValue(0, C, new Date(2024, 5, 1));
    sheet.setValue(1, C, 45000);
    sheet.setValue(2, C, 'txt');
    sheet.setFormula(3, C, '=1/0');
    sheet.setValue(4, C, true);
    sheet.setValue(5, C, new Date(2020, 0, 1));
    sheet.setFormula(6, C, '=NA()');
    sheet.setValue(7, C, -1);
    const read = () =>
      Array.from({ length: 9 }, (_, row) => {
        const value = sheet.getValue(row, C);
        return value instanceof Date
          ? value.getFullYear()
          : value !== null && typeof value === 'object'
            ? String(value)
            : value;
      });
    sheet.sortRange(0, C, 9, 1, true, [{ index: C, ascending: true }]);
    expect(read()).toEqual([
      -1,
      2020,
      45000,
      2024,
      '#DIV/0!',
      '#N/A',
      'txt',
      true,
      null,
    ]);
    sheet.sortRange(0, C, 9, 1, true, [{ index: C, ascending: false }]);
    expect(read()).toEqual([
      true,
      'txt',
      '#N/A',
      '#DIV/0!',
      2024,
      45000,
      2020,
      -1,
      null,
    ]);
  });

  it('applies several keys with blanks last for every key', () => {
    const sheet = new SS.Workbook().getActiveSheet();
    const rows: unknown[][] = [
      ['b', 2],
      ['a', 2],
      ['b', 1],
      ['a', 1],
      [null, 1],
      ['c', null],
    ];
    rows.forEach(([k, l], row) => {
      sheet.setValue(row, C, k);
      sheet.setValue(row, C + 1, l);
    });
    sheet.sortRange(0, C, 6, 2, true, [
      { index: C + 1, ascending: true },
      { index: C, ascending: false },
    ]);
    expect(
      rows.map((_, row) => [
        sheet.getValue(row, C),
        sheet.getValue(row, C + 1),
      ]),
    ).toEqual([
      ['b', 1],
      ['a', 1],
      [null, 1],
      ['b', 2],
      ['a', 2],
      ['c', null],
    ]);
  });

  it('sorts columns by a sheet row with blanks last', () => {
    const sheet = new SS.Workbook().getActiveSheet();
    sheet.setValue(0, C, 'z');
    sheet.setValue(0, C + 1, 5);
    sheet.setValue(1, C, 1);
    sheet.setValue(1, C + 1, 2);
    sheet.setValue(1, C + 2, 3);
    sheet.sortRange(0, C, 2, 3, false, [{ index: 0, ascending: true }]);
    expect([C, C + 1, C + 2].map((col) => sheet.getValue(0, col))).toEqual([
      5,
      'z',
      null,
    ]);
    expect([C, C + 1, C + 2].map((col) => sheet.getValue(1, col))).toEqual([
      2, 1, 3,
    ]);
  });

  it('RowFilter.sortColumn takes the sheet column and records it for getSortState', () => {
    for (const ascending of [true, false]) {
      const sheet = new SS.Workbook().getActiveSheet();
      const values = ['Hdr', 'pera', 5, null, 'Mela', -2, true, 'banana', 10];
      values.forEach((value, row) => {
        sheet.setValue(row, C, value);
        sheet.setValue(row, C + 1, row);
      });
      const filter = new SS.Filter.HideRowFilter(
        new SS.Range(1, C, values.length - 1, 2),
      );
      sheet.rowFilter(filter);
      filter.sortColumn(C, ascending);
      const order = values.map((_, row) => sheet.getValue(row, C + 1));
      expect(order).toEqual(
        ascending ? [0, 5, 2, 8, 7, 4, 1, 6, 3] : [0, 6, 1, 4, 7, 8, 2, 5, 3],
      );
      expect(filter.getSortState(C)).toBe(
        ascending ? SS.SortState.ascending : SS.SortState.descending,
      );
    }
  });
});
