// @vitest-environment jsdom
/**
 * TASK 156 item 6 (real-clipboard probes `.probe/t156/ui-paste.mjs` ndiff 0 and `.probe/t156/mso.mjs`,
 * Playwright + `navigator.clipboard.write(ClipboardItem(text/html, text/plain))` + Ctrl+V on both
 * designer-compare sides): the trial applies the pasted document's `td { … }` ELEMENT rule (the
 * 11 pt Calibri font lands on every cell), ignores that rule's unquoted `mso-number-format`, and
 * maps exactly nine Excel NAMED number formats (`Short Date` → `m/d/yyyy`, …) while storing every
 * other name (`Number`, `Currency`, `Accounting`, `Date`, `Long Date`, `General`) VERBATIM as the
 * formatter string — the trial's own quirk, kept for drop-in parity. An epoch-day instant
 * (`15:30` → serial 0.6458) with the `General` formatter shows `12/30/1899 15:30:00` on the trial.
 */
import { describe, expect, it } from 'vitest';
import { GC } from '../lib/main.ts';
import { parseExcelHtml } from '../lib/features/paste-excel.ts';
import { stubCanvas2d } from './fixtures/stub-canvas2d.js';

const { GeneralFormatter } = GC.Spread.Formatter;
stubCanvas2d();

const doc = (classes: string, body: string): string =>
  `<html><head><style>\ntd{color:black;font-size:11.0pt;font-weight:400;font-family:Calibri, sans-serif;mso-number-format:General;text-align:general;vertical-align:bottom;white-space:nowrap;}\n${classes}\n</style></head><body><table><!--StartFragment-->${body}<!--EndFragment--></table></body></html>`;

describe('TASK 156: Excel clipboard — td element rule and named formats (trial parity)', () => {
  it('applies the td element rule font to every cell, class rules overriding it', () => {
    const html = doc(
      '.xl65{font-weight:700;background:yellow;} .xl66{mso-number-format:"0\\.00";}',
      '<tr><td class=xl65>Name</td><td>Pen</td><td class=xl66>1.50</td></tr>',
    );
    const grid = parseExcelHtml(html);
    expect(grid).not.toBeNull();
    const [name, pen, num] = grid![0];
    expect(name.style?.font).toBe('700 14.6667px Calibri, sans-serif');
    expect(name.style?.backColor).toBe('rgb(255, 255, 0)');
    expect(pen.style?.font).toBe('14.6667px Calibri, sans-serif');
    expect(num.style?.font).toBe('14.6667px Calibri, sans-serif');
    expect(num.style?.formatter).toBe('0.00');
    // the td rule's UNQUOTED mso-number-format:General never reaches the formatter (measured:
    // the plain cell keeps an EMPTY formatter on the trial, while a class "General" stores one).
    expect(pen.style?.formatter).toBeUndefined();
  });

  it('maps the nine named formats the trial maps and keeps the rest verbatim', () => {
    const names = [
      'General',
      'Number',
      'Currency',
      'Accounting',
      'Date',
      'Long Date',
      'Medium Date',
      'Short Date',
      'Long Time',
      'Medium Time',
      'Short Time',
      'Percent',
      'Fixed',
      'Standard',
      'Scientific',
    ];
    const mapped = [
      'General',
      'Number',
      'Currency',
      'Accounting',
      'Date',
      'Long Date',
      'd-mmm-yy',
      'm/d/yyyy',
      'h:mm:ss AM/PM',
      'h:mm AM/PM',
      'hh:mm',
      '0.00%',
      '0.00',
      '#,##0.00',
      '0.00E+00',
    ];
    const classes = names
      .map((n, i) => `.x6${i}{mso-number-format:"${n}";}`)
      .join('\n');
    const body = `<tr>${names.map((_, i) => `<td class="x6${i}">1234.5</td>`).join('')}</tr>`;
    const grid = parseExcelHtml(doc(classes, body));
    expect(grid![0].map((cell) => cell.style?.formatter)).toEqual(mapped);
  });

  it('renders an epoch-day instant under `General` like the trial (12/30/1899 15:30:00)', () => {
    const formatter = new GeneralFormatter();
    formatter.formatString('General');
    expect(formatter.format(new Date(1899, 11, 30, 15, 30, 0))).toBe(
      '12/30/1899 15:30:00',
    );
    expect(formatter.format(new Date(1899, 11, 30))).toBe('12/30/1899');
    // untouched paths keep rendering through the ssf engine (TASK 114/124 expectations)
    expect(formatter.format(new Date(2024, 0, 5, 15, 30))).toBe(
      '1/5/2024 15:30:00',
    );
    expect(formatter.format(1234.5)).toBe('1234.5');
  });
});
