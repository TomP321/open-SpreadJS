// @vitest-environment jsdom
/*
 * TASK 103 — status-bar number formatting and Count semantics.
 * All expectations are the official bar's answers, observed black-box on the
 * designer-compare `?side=official` page (`.probe/t103/` battery, Nov 2026):
 * every statistic number is `String(Number(value.toPrecision(10)))` — fixed
 * notation below 1e21, JS exponential (`1e+21`, `3e-10`) beyond — thousands-free
 * and culture-agnostic. Count counts any cell holding a value (empty strings and
 * booleans included); only finite numbers feed Sum/Average/Min/Max; the whole
 * statistics group hides when Count < 2.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { statusNumber } from '../lib/features/controls.ts';
import type { StatusBar } from '../lib/features/controls.ts';
import type { Worksheet } from '../lib/worksheet.ts';
import { _resetResourceCache } from '../lib/localization.ts';

const StatusBarNs = GC.Spread.Sheets.StatusBar;

function statusHost(): HTMLElement {
  const host = document.createElement('div');
  document.body.append(host);
  return host;
}

/** Bound bar over a sheet holding exactly `values` in row 0 (null = left empty). */
function barFor(values: unknown[]): { bar: StatusBar; sheet: Worksheet } {
  const bar = new StatusBarNs.StatusBar(statusHost());
  const wb = new GC.Spread.Sheets.Workbook();
  const sheet = wb.getActiveSheet();
  values.forEach((value, col) => {
    if (value !== null) sheet.setValue(0, col, value as never);
  });
  sheet.setSelection(0, 0, 1, values.length);
  bar.bind(wb);
  return { bar, sheet };
}

const value = (bar: StatusBar, name: string): unknown => bar.get(name)!.value;

describe('statusNumber (measured official format)', () => {
  it('rounds to 10 significant digits: the 153.33333333333334 report case', () => {
    expect(statusNumber(153.33333333333334)).toBe('153.3333333');
    expect(statusNumber(460 / 3)).toBe('153.3333333');
  });
  it('cleans float noise through the 10-digit round-trip', () => {
    expect(statusNumber(0.1 + 0.2)).toBe('0.3');
    expect(statusNumber(1234567.89 + 9876543.21)).toBe('11111111.1');
  });
  it('keeps 10 significant digits for large integers (measured: 1234567890000)', () => {
    expect(statusNumber(1234567890123 + 1)).toBe('1234567890000');
    expect(statusNumber(1e10 + 1)).toBe('10000000000');
    expect(statusNumber((1e10 + 1) / 2)).toBe('5000000001');
    expect(statusNumber(123456.7891234561)).toBe('123456.7891');
    expect(statusNumber(0.0001234567890123)).toBe('0.000123456789');
  });
  it('stays fixed notation below 1e21 and switches to exponential at/above it', () => {
    expect(statusNumber(2e20)).toBe('200000000000000000000');
    expect(statusNumber(1e20)).toBe('100000000000000000000');
    expect(statusNumber(1e21)).toBe('1e+21');
    expect(statusNumber(3e21)).toBe('3e+21');
    expect(statusNumber(-1.5e21)).toBe('-1.5e+21');
    expect(statusNumber(1e300 + 1e300)).toBe('2e+300');
  });
  it('matches the JS small-number thresholds (1e-6 fixed, 1e-7 exponential)', () => {
    expect(statusNumber(2e-6)).toBe('0.000002');
    expect(statusNumber(1e-7)).toBe('1e-7');
    expect(statusNumber(3e-10)).toBe('3e-10');
  });
  it('passes zero, negatives and non-finite through as plain number text', () => {
    expect(statusNumber(0)).toBe('0');
    expect(statusNumber(-0.3333333333333333)).toBe('-0.3333333333');
    expect(statusNumber(Infinity)).toBe('Infinity');
  });
});

describe('StatusBar statistics (official battery cases)', () => {
  it('A: 100/150/210 -> Sum: 460, Count: 3, Average: 153.3333333', () => {
    const { bar } = barFor([100, 150, 210]);
    expect(value(bar, 'sum')).toBe('Sum: 460');
    expect(value(bar, 'count')).toBe('Count: 3');
    expect(value(bar, 'average')).toBe('Average: 153.3333333');
  });
  it('B: 1234567.89/9876543.21 -> Sum: 11111111.1, Average: 5555555.55', () => {
    const { bar } = barFor([1234567.89, 9876543.21]);
    expect(value(bar, 'sum')).toBe('Sum: 11111111.1');
    expect(value(bar, 'average')).toBe('Average: 5555555.55');
  });
  it('C: 0.1/0.2 -> Sum: 0.3, Average: 0.15 (no float noise on the bar)', () => {
    const { bar } = barFor([0.1, 0.2]);
    expect(value(bar, 'sum')).toBe('Sum: 0.3');
    expect(value(bar, 'average')).toBe('Average: 0.15');
  });
  it('I: 1234567890123/1 rounds the 13-digit sum to 10 significant digits', () => {
    const { bar } = barFor([1234567890123, 1]);
    expect(value(bar, 'sum')).toBe('Sum: 1234567890000');
    expect(value(bar, 'average')).toBe('Average: 617283945100');
  });
  it('E/H: exponential for >=1e21 sums, positive and negative', () => {
    const a = barFor([1e21, 2e21]);
    expect(value(a.bar, 'sum')).toBe('Sum: 3e+21');
    expect(value(a.bar, 'average')).toBe('Average: 1.5e+21');
    const b = barFor([-1e21, -2e21]);
    expect(value(b.bar, 'sum')).toBe('Sum: -3e+21');
    expect(value(b.bar, 'average')).toBe('Average: -1.5e+21');
  });
  it('G: 1e-10/2e-10 -> Sum: 3e-10, Average: 1.5e-10', () => {
    const { bar } = barFor([1e-10, 2e-10]);
    expect(value(bar, 'sum')).toBe('Sum: 3e-10');
    expect(value(bar, 'average')).toBe('Average: 1.5e-10');
  });
  it('F: -1/3 and 2/3 -> Sum: 0.3333333333, Average: 0.1666666667', () => {
    const { bar } = barFor([-1 / 3, 2 / 3]);
    expect(value(bar, 'sum')).toBe('Sum: 0.3333333333');
    expect(value(bar, 'average')).toBe('Average: 0.1666666667');
  });
  it('mixed battery row: Min: -0.3333333333, Max: 1e+21, mixed 1e+21 sum/average', () => {
    const { bar } = barFor([
      -1 / 3,
      2 / 3,
      1e21,
      1234567890123,
      1e-10,
      153.33333333333334,
    ]);
    expect(value(bar, 'min')).toBe('Min: -0.3333333333');
    expect(value(bar, 'max')).toBe('Max: 1e+21');
    expect(value(bar, 'sum')).toBe('Sum: 1.000000001e+21');
    expect(value(bar, 'average')).toBe('Average: 166666666900000000000');
    expect(value(bar, 'numericalCount')).toBe('Numerical Count: 6');
  });
});

describe('StatusBar Count semantics (official battery cases)', () => {
  it('counts cells holding an empty string: 7/""/3 in a 5-cell row -> Count: 3', () => {
    const { bar, sheet } = barFor([7, '', 3, null, null]);
    expect(value(bar, 'count')).toBe('Count: 3');
    expect(sheet.getValue(0, 1)).toBe('');
    expect(value(bar, 'sum')).toBe('Sum: 10');
    expect(value(bar, 'average')).toBe('Average: 5');
  });
  it('counts booleans but keeps them out of Sum/Average: true/false/1 -> Count: 3, Sum: 1, Average: 1', () => {
    const { bar } = barFor([true, false, 1]);
    expect(value(bar, 'count')).toBe('Count: 3');
    expect(value(bar, 'numericalCount')).toBe('Numerical Count: 1');
    expect(value(bar, 'sum')).toBe('Sum: 1');
    expect(value(bar, 'average')).toBe('Average: 1');
  });
  it('counts text cells: hello/0/5/""/7 -> Count: 5, Sum: 12, Average: 4', () => {
    const { bar } = barFor(['hello', 0, 5, '', 7]);
    expect(value(bar, 'count')).toBe('Count: 5');
    expect(value(bar, 'numericalCount')).toBe('Numerical Count: 3');
    expect(value(bar, 'sum')).toBe('Sum: 12');
    expect(value(bar, 'average')).toBe('Average: 4');
  });
  it('hides the whole statistics group when fewer than 2 counted cells are selected', () => {
    const single = barFor([42]);
    expect(value(single.bar, 'count')).toBe('');
    expect(value(single.bar, 'sum')).toBe('');
    const oneOfFive = barFor([42, null, null, null, null]);
    expect(value(oneOfFive.bar, 'count')).toBe('');
    expect(value(oneOfFive.bar, 'average')).toBe('');
  });
  it('average divides by the numerical count, not the cell count', () => {
    const { bar } = barFor(['a', 'b', 1, 2]);
    expect(value(bar, 'count')).toBe('Count: 4');
    expect(value(bar, 'sum')).toBe('Sum: 3');
    expect(value(bar, 'average')).toBe('Average: 1.5');
  });
});

describe('StatusBar culture behaviour (official: separators never reach the bar)', () => {
  it('keeps dot decimals and thousands-free sums under the it-it culture', () => {
    GC.Spread.Common.CultureManager.culture('it-it');
    _resetResourceCache();
    try {
      const { bar } = barFor([100, 150, 210, 1234567890123]);
      expect(value(bar, 'sum')).toBe('Sum: 1234567891000');
      expect(value(bar, 'average')).toBe('Average: 308641972600');
      expect(value(bar, 'count')).toBe('Count: 4');
    } finally {
      GC.Spread.Common.CultureManager.culture('en-us');
      _resetResourceCache();
    }
  });
});
