import type { PastedValue } from './paste-excel-types.ts';
import { detectPastedDateOrText } from './paste-excel-dates.ts';

const GROUPED = /^[+-]?\$?\d{1,3}(?:,\d{3})+(?:\.\d+)?%?$/;
const PLAIN = /^[+-]?(?:\d+(\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?%?$/;
const CURRENCY = /^[+-]?\$\d[\d,]*(?:\.\d+)?$/;
const PARENTHESIZED = /^\(\s*\$?\s*(\d[\d,]*(?:\.\d+)?)\s*\)$/;
const SCIENTIFIC = /^[+-]?\d+(?:\.\d+)?[eE][+-]?\d+$/;
const PERCENT = /^[+-]?(?:\d+(\.\d+)?|\.\d+)%$/;

/** The decimals a number text carries (`1,234.5` → 1, `1,234` → 0). */
function decimals(text: string): number {
  const dot = /(\d*)\.(\d+)$/.exec(text.replace(/,/g, ''));
  return dot ? dot[2].length : 0;
}

/** Grouped-number pattern: `#,##0`, with `.00` whenever the text has decimals (trial-measured). */
function groupedFormat(
  text: string,
  percent: boolean,
  currency: boolean,
): string {
  if (percent) return '0.00%';
  if (currency) return '$#,##0.00;[Red]($#,##0.00)';
  return decimals(text) > 0 ? '#,##0.00' : '#,##0';
}

/**
 * Re-type one pasted text the way the trial does on paste (values, number formats, the
 * leading-sign formula rule). `undefined` hands the text back to the ordinary edit parser.
 */
export function detectPastedText(text: string): PastedValue | undefined {
  const value = text.trim();
  if (!value) return undefined;
  // A leading + or - makes it a formula for the trial (measured: `-42.5` stores formula `-42.5`).
  if (/^[+-](?=[\d.])/.test(value) && PLAIN.test(value.replace(/\s/g, '')))
    return { value: Number(value), formula: value };
  if (SCIENTIFIC.test(value))
    return { value: Number(value), formatter: '0.00E+00' };
  const negative = PARENTHESIZED.exec(value);
  if (negative)
    return {
      value: -Number(negative[1].replace(/,/g, '')),
      formatter: groupedFormat(negative[1], false, false),
    };
  if (CURRENCY.test(value)) {
    const sign = value.startsWith('-') ? -1 : 1;
    return {
      value: sign * Number(value.replace(/[+-]?\$/, '').replace(/,/g, '')),
      formatter: groupedFormat(value, false, true),
    };
  }
  if (PERCENT.test(value)) {
    const number = Number(value.replace(/%$/, ''));
    if (Number.isFinite(number))
      return {
        value: number / 100,
        formatter: groupedFormat(value, true, false),
      };
  }
  if (GROUPED.test(value)) {
    const percent = value.endsWith('%');
    const number = Number(value.replace(/[$,%]/g, ''));
    if (!Number.isFinite(number)) return undefined;
    return percent
      ? { value: number / 100, formatter: groupedFormat(value, true, false) }
      : {
          value: number,
          formatter: groupedFormat(value, false, value.startsWith('$')),
        };
  }
  if (PLAIN.test(value) && !/[eE%]$/.test(value)) {
    const number = Number(value);
    if (Number.isFinite(number)) return { value: number, formatter: '' };
  }
  return detectPastedDateOrText(value, text);
}
