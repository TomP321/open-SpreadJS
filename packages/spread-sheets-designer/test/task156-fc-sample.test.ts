/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * TASK 156 item 7 (real Format Cells dialog on both sides, `.probe/t157/k12.mjs`, `k13.mjs`,
 * `k13b.mjs`): when the formatted cell is EMPTY the trial previews the placeholder value
 * `12345`, formatted with the category's current options — General/Text `12345`, Number
 * `12345.00`, Currency and Accounting `$12,345.00`, Percentage `1234500.00%`, Scientific
 * `1.23E+04`, Date `10/18/1933` (the serial), Time `12:00:00 AM`, Fraction/Special/Custom
 * `12345`. (Ours showed an empty Sample box.) A non-empty value keeps the cell value
 * (string cells stay strings: Number of `hello` previews `hello` on both sides).
 */
import { describe, expect, it } from 'vitest';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { GC } from '@mescius/spread-sheets';
import { FormatDialogContent } from '../lib/dialogs/FormatDialog.tsx';
import { englishResources } from '../lib/resources.ts';

const designer: any = {
  gc: GC,
  resources: englishResources,
  getWorkbook: () => null,
  spreadsheet: null,
  invalidate: () => undefined,
};

function sample(data: Record<string, unknown>): string {
  const html = renderToStaticMarkup(
    React.createElement(FormatDialogContent, {
      designer,
      data,
      update: () => undefined,
    } as any),
  );
  const m = /<div class="gc-num-sample-text"[^>]*>([^<]*)</.exec(html);
  if (!m) throw new Error(`no sample box: ${html.slice(0, 300)}`);
  return m[1]!.trim(); // the trial reads back via innerText (padded accounting glyphs included)
}

describe('TASK 156 Format Cells Sample placeholder for empty cells', () => {
  it('General/Text/Fraction/Special preview the plain placeholder 12345', () => {
    expect(sample({ category: 'General', sampleValue: '' })).toBe('12345');
    expect(sample({ category: 'Text', sampleValue: '' })).toBe('12345');
    expect(sample({ category: 'Fraction', sampleValue: '' })).toBe('12345');
    expect(sample({ category: 'Special', sampleValue: '' })).toBe('12345');
  });
  it('the numeric categories format the placeholder with their default options', () => {
    expect(sample({ category: 'Number', sampleValue: '' })).toBe('12345.00');
    expect(sample({ category: 'Currency', sampleValue: '' })).toBe(
      '$12,345.00',
    );
    expect(sample({ category: 'Accounting', sampleValue: '' })).toBe(
      '$12,345.00',
    );
    expect(sample({ category: 'Percentage', sampleValue: '' })).toBe(
      '1234500.00%',
    );
    expect(sample({ category: 'Scientific', sampleValue: '' })).toBe(
      '1.23E+04',
    );
  });
  it('Date and Time read the placeholder as a serial (10/18/1933, 12:00:00 AM)', () => {
    expect(sample({ category: 'Date', sampleValue: '' })).toBe('10/18/1933');
    expect(sample({ category: 'Time', sampleValue: '' })).toBe('12:00:00 AM');
  });
  it('Custom formats the placeholder with its code; General code stays plain', () => {
    expect(
      sample({ category: 'Custom', formatCode: '0.000', sampleValue: '' }),
    ).toBe('12345.000');
    expect(
      sample({ category: 'Custom', formatCode: '', sampleValue: '' }),
    ).toBe('12345');
  });
  it('a non-empty cell keeps its own value (strings never become the placeholder)', () => {
    expect(sample({ category: 'Number', sampleValue: 987.654 })).toBe('987.65');
    expect(sample({ category: 'Currency', sampleValue: 'hello' })).toBe(
      'hello',
    );
    expect(sample({ category: 'Text', sampleValue: 'hello' })).toBe('hello');
  });
});
