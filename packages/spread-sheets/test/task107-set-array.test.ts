// @vitest-environment jsdom
/**
 * TASK 107 item 1 (round 2, measured on the trial through the compare page):
 * `Worksheet.setArray` also accepts a FLAT array — every element becomes the single cell of one
 * row written downward from the anchor (`setArray(14, 1, ['one','two','three'])` fills B15, B16
 * and B17). Ours threw `values?.forEach is not a function` on that input.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';

const { Worksheet } = GC.Spread.Sheets;

describe('setArray with a flat array (trial parity)', () => {
  it('writes one value per row downward from the anchor', () => {
    const sheet = new Worksheet('Flat');
    sheet.setArray(14, 1, ['one', 'two', 'three']);
    expect([
      sheet.getValue(14, 1),
      sheet.getValue(15, 1),
      sheet.getValue(16, 1),
    ]).toEqual(['one', 'two', 'three']);
    expect(sheet.getValue(14, 2)).toBeNull();
    expect(sheet.getValue(17, 1)).toBeNull();
  });

  it('still accepts the nested form and mixed rows', () => {
    const sheet = new Worksheet('Nested');
    sheet.setArray(0, 0, [[1, 2], [3]]);
    expect([
      sheet.getValue(0, 0),
      sheet.getValue(0, 1),
      sheet.getValue(1, 0),
      sheet.getValue(1, 1),
    ]).toEqual([1, 2, 3, null]);
  });

  it('a flat array of numbers keeps the values typed', () => {
    const sheet = new Worksheet('Typed');
    sheet.setArray(2, 3, [10, 'text', null]);
    expect([
      sheet.getValue(2, 3),
      sheet.getValue(3, 3),
      sheet.getValue(4, 3),
    ]).toEqual([10, 'text', null]);
  });
});
