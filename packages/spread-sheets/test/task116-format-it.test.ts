/**
 * TASK 116 — the number formats an Italian user types, measured black-box on the running trial
 * (apps/designer-compare 5188, `?platform=win`):
 *  - The trial reads a `,` inside the integer part as group placeholders that still COUNT as
 *    integer digits and pad with `0`: `0,00` 1234.5 -> "1,235", `0,00` 1.2345 -> "001",
 *    `0,000` 1.2345 -> "0,001", `0,0000` 1234.5 -> "01,235", `#,##` -> "1,235",
 *    `#,##0,00` 12.3 -> "012", `#,##,##0` 1234567 -> "1,234,567", `0,00%` 0.1899 -> "019%",
 *    `0,00.00` 1234.5 -> "1,234.50". SSF rejects all of them; the trial renders them anyway,
 *    so ours must not throw.
 *  - A `,` in the FRACTIONAL part adds decimal places: `0.00,00` 1234.5 -> "1234.5000",
 *    `0.00,0` 12.34567 -> "12.346", `0.0,00` 1234.5 -> "1234.500" (while the Excel scaling
 *    form `0.0,,` 1234567 stays "1.2").
 *  - A code the engine cannot parse still renders the value the General way (trial
 *    `#]##0[00` 1234.5 -> "1234.5"), never a broken cell.
 *  - it-IT (our own culture, TASK 88: the trial core ships no Italian culture) reads the same
 *    pattern with its own punctuation: "#.##0,00" -> "1.234,50", "0,00%" -> "18,99%", while a
 *    canonical "#,##0.00" stays "1.234,50" — so dialog output and hand-written code agree.
 */

import { afterEach, describe, expect, it } from 'vitest';
import { GeneralFormatter } from '../lib/formatter.ts';
import { CultureManager } from '../lib/culture.ts';

afterEach(() => CultureManager.culture('en-US'));

describe('TASK 116 number-format codes (trial measurements)', () => {
  it('renders the trial group-placeholder forms SSF rejects', () => {
    const cases: [string, number, string][] = [
      ['0,00', 1234.5, '1,235'],
      ['0,00', 1.2345, '001'],
      ['0,00', 12.3, '012'],
      ['0,000', 1.2345, '0,001'],
      ['0,000', 1234.5, '1,235'],
      ['0,0000', 1234.5, '01,235'],
      ['00,00', 12.3, '0,012'],
      ['#,##', 1234.5, '1,235'],
      ['#,##', 12.3, '12'],
      ['#,##0,00', 1234.5, '1,235'],
      ['#,##0,00', 12.3, '012'],
      ['#,##,##0', 1234567, '1,234,567'],
      ['0,00%', 0.1899, '019%'],
      ['0,00%', 12.3, '1,230%'],
      ['0,00.00', 1234.5, '1,234.50'],
      ['0,00;-0,00', -1234.5, '-1,235'],
    ];
    for (const [format, value, expected] of cases)
      expect(
        new GeneralFormatter(format).format(value),
        `${format} ${value}`,
      ).toBe(expected);
  });

  it('counts a comma inside the fractional part as extra decimal places', () => {
    expect(new GeneralFormatter('0.00,00').format(1234.5)).toBe('1234.5000');
    expect(new GeneralFormatter('0.00,0').format(12.34567)).toBe('12.346');
    expect(new GeneralFormatter('0.0,00').format(1234.5)).toBe('1234.500');
    expect(new GeneralFormatter('#,##0.00,00').format(1234.5)).toBe(
      '1,234.5000',
    );
    // Excel scaling commas are untouched.
    expect(new GeneralFormatter('0.0,,').format(1234567)).toBe('1.2');
  });

  it('falls back to the General text instead of throwing (trial "#]##0[00")', () => {
    const warn = console.warn;
    const warned: string[] = [];
    console.warn = (message: unknown) => void warned.push(String(message));
    try {
      expect(new GeneralFormatter('#]##0[00').format(1234.5)).toBe('1234.5');
      expect(warned.length).toBe(1);
      expect(warned[0]).toContain('NotImplemented: GeneralFormatter format');
      expect(new GeneralFormatter('#]##0[00').format(1234.5)).toBe('1234.5');
      expect(warned.length).toBe(1); // warned once per pattern, not per repaint
    } finally {
      console.warn = warn;
    }
  });
});

describe('TASK 116 Italian notation under it-IT', () => {
  it('reads a culture-shaped code with the culture punctuation and renders it Italian', () => {
    CultureManager.culture('it-it');
    expect(new GeneralFormatter('#.##0,00').format(1234.5)).toBe('1.234,50');
    expect(new GeneralFormatter('#.###0,00').format(1234.5)).toBe('1.234,50');
    expect(new GeneralFormatter('0,00%').format(0.1899)).toBe('18,99%');
    expect(new GeneralFormatter('0,00').format(1234.5)).toBe('1234,50');
  });

  it('keeps canonical codes canonical (no ping-pong) and still localizes separators', () => {
    CultureManager.culture('it-it');
    expect(new GeneralFormatter('#,##0.00').format(1234.5)).toBe('1.234,50');
    expect(new GeneralFormatter('#,##0').format(1234.5)).toBe('1.235');
    expect(new GeneralFormatter('#,##0').format(-1234)).toBe('-1.234');
    expect(new GeneralFormatter('0.00%').format(0.1234)).toBe('12,34%');
    expect(new GeneralFormatter('[$€-410] #,##0.00').format(1234.5)).toBe(
      '€ 1.234,50',
    );
    expect(new GeneralFormatter('0.00').format(1234.5)).toBe('1234,50');
  });
});
