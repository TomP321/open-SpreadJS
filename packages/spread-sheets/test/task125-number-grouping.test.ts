// @vitest-environment jsdom
/* TASK 125 (Firefox parity sweep, measured on the trial in Chromium AND Firefox — `.probe/t125-p12.log`):
 * typed text becomes a number only when the group separators group correctly; otherwise the cell
 * keeps the text. The Italian culture applies the same rule to its `.` group separator. */
import { describe, expect, it } from 'vitest';
import { GeneralFormatter } from '../lib/formatter.ts';

describe('TASK 125 group-separator validation on input', () => {
  const en = new GeneralFormatter();
  it('accepts well-formed groups and rejects ragged ones (en-US)', () => {
    expect(en.parse('1,234')).toBe(1234);
    expect(en.parse('1,234.5')).toBe(1234.5);
    expect(en.parse('1,234,567')).toBe(1234567);
    expect(en.parse('-1,234')).toBe(-1234);
    expect(en.parse('1,000')).toBe(1000);
    expect(en.parse('1,234%')).toBe(12.34);
    // the trial keeps all of these as TEXT (the old behaviour dropped the commas and produced a number):
    expect(en.parse('12,5')).toBe('12,5');
    expect(en.parse('12,34')).toBe('12,34');
    expect(en.parse('1,2345')).toBe('1,2345');
    expect(en.parse('12,345,6')).toBe('12,345,6');
    expect(en.parse('.1,234')).toBe('.1,234');
    expect(en.parse('1,2e3')).toBe('1,2e3');
    expect(en.parse('12.34.56')).toBe('12.34.56');
  });

  it('keeps ungrouped numbers and plain decimals working', () => {
    expect(en.parse('1234')).toBe(1234);
    expect(en.parse('.5')).toBe(0.5);
    expect(en.parse('-12.5')).toBe(-12.5);
    expect(en.parse('1e3')).toBe(1000);
  });

  it('applies the same rule to the it-IT separators (group ".", decimal ",")', () => {
    const it = new GeneralFormatter(undefined, 'it-it');
    expect(it.parse('1.234,56')).toBe(1234.56);
    expect(it.parse('1.234.567')).toBe(1234567);
    expect(it.parse('12,5')).toBe(12.5); // the decimal comma still works
    expect(it.parse('1.2345,6')).toBe('1.2345,6');
    expect(it.parse('12.34')).toBe('12.34'); // "." is the group separator here — three digits required
  });

  it('still parses a currency-wrapped group and parenthesised negatives', () => {
    expect(en.parse('($1,234.00)')).toBe(-1234);
    expect(en.parse('($1,23.00)')).toBe('($1,23.00)');
  });
});
