/**
 * TASK 116 — the number formats on CHART axes and data labels, as an Italian Windows user sets
 * them (apps/designer-compare 5188, `?side=official` vs `?side=ours`).
 *
 * The trial paints an axis tick / data label through the same format-code engine as the cells:
 * `axes().primaryValue.numberFormat('#,##0.00')` labels 1234.5 as `1,234.50` (en-US probe), and
 * a percent code scales the tick (`0.00%` -> `18.99%`). Ours used a private mini-formatter for
 * chart labels, which ignored the workbook culture and any code shape it did not recognize —
 * under it-IT the cells said `1.234,50` while the axis said `1,234.50`. The labels now run
 * through the core `GeneralFormatter`, so the axis, the labels and the grid agree.
 */
 
import { afterEach, describe, expect, it } from 'vitest';
import { CultureManager } from '../lib/culture.ts';
import { formatAxisNumber, formatValue } from '../lib/features/charts/scale.ts';

afterEach(() => CultureManager.culture('en-US'));

describe('TASK 116 chart number formats', () => {
  // Supervisor merge note: '[$€-410]' does NOT switch the separators while the running culture is en-US — TASK 115
  // measured this on the trial (.probe/t115); the chart formatter follows the cell formatter, so the -410 case shows 1,234.50.
  it('renders axis and label codes the way the cell formatter does (en-US)', () => {
    expect(formatValue(1234.5, '#,##0.00')).toBe('1,234.50');
    expect(formatValue(1234.5, '#,##0')).toBe('1,235');
    expect(formatValue(0.1899, '0.00%')).toBe('18.99%');
    expect(formatValue(-1234.5, '#,##0.00;[Red]-#,##0.00')).toBe('-1,234.50');
    // The locale tag picks the culture whose separators the number uses — the trial documents
    // exactly this (`[$-407]0,000.000` -> `100.000,000` once a de-DE culture is registered).
    // Ours ships the it-it culture (TASK 88: the trial core does not), so an Italian tag resolves.
    expect(formatValue(1234.5, '[$€-410] #,##0.00')).toBe('€ 1,234.50');
    expect(formatValue(1234.5, '[$€-409] #,##0.00')).toBe('€ 1,234.50');
    // General keeps the trial's tick rounding (no floating-point noise on the axis).
    expect(formatValue(0.1 + 0.2)).toBe('0.3');
    expect(formatAxisNumber(0.1 + 0.2)).toBe('0.3');
    expect(formatAxisNumber(12345.6789)).toBe('12345.6789');
  });

  it('follows the workbook culture and the Italian code shape (it-IT)', () => {
    CultureManager.culture('it-it');
    expect(formatValue(1234.5, '#,##0.00')).toBe('1.234,50');
    expect(formatValue(1234.5, '#.##0,00')).toBe('1.234,50'); // typed with Italian separators
    expect(formatValue(0.1899, '0,00%')).toBe('18,99%');
    expect(formatValue(0.1899, '0.00%')).toBe('18,99%');
    expect(formatAxisNumber(12345.6789)).toBe('12345,6789');
  });
});
