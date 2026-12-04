import type { TextColumnFormat } from './types.ts';
import type { GCRoot } from '../core-internals.ts';

const NUMBER_LIKE = /^[-+]?(\d+(\.\d*)?|\.\d+)([eE][-+]?\d+)?$/;
const DATE_TOKENS = /^(MDY|DMY|YMD|MY|YM|MD|D|M|Y)$/;

/** Convert one split field to its final cell value under the column format. */
export function coerceFieldValue(raw: string, format: TextColumnFormat, GC: GCRoot): unknown {
  const trimmed = format.format === 'Text' ? raw : raw.trim();
  if (format.format === 'Text') return raw;
  if (format.format === 'Date' && DATE_TOKENS.test(format.dateType) && trimmed) {
    const date = parseDateString(trimmed, format.dateType);
    if (date) return dateToSerial(GC, date);
    return trimmed;
  }
  if (format.format === 'General' || format.format === 'Date') {
    let candidate = trimmed;
    if (format.thousandsSeparator && candidate.includes(format.thousandsSeparator)) candidate = candidate.split(format.thousandsSeparator).join('');
    const decimal = format.decimalSeparator ?? '.';
    if (decimal !== '.' && candidate.includes(decimal)) candidate = candidate.split(decimal).join('.');
    if (NUMBER_LIKE.test(candidate) && candidate !== '') return Number(candidate);
    if (/^(TRUE|FALSE)$/i.test(candidate)) return candidate.toUpperCase() === 'TRUE';
  }
  return trimmed;
}

export function parseDateString(text: string, token: string): Date | null {
  const parts = text.split(/[-/.,\s]+/).filter((part) => part);
  const numbers = parts.map(Number);
  if (!numbers.length || numbers.some((n) => !Number.isFinite(n))) return null;
  let year = 1900, month = 1, day = 1;
  if (token === 'MDY' || token === 'DMY' || token === 'YMD') {
    const order = token === 'YMD' ? [0, 1, 2] : token === 'MDY' ? [1, 2, 0] : [2, 1, 0];
    [month, day, year] = [numbers[order[0]!], numbers[order[1]!], numbers[order[2]!]];
  } else if (token === 'MY' || token === 'YM') {
    const monthName = parts[token === 'MY' ? 0 : 1]!;
    year = numbers[token === 'MY' ? 1 : 0]!;
    month = monthNumber(monthName);
  } else if (token === 'MD') {
    month = numbers[0]!; day = numbers[1]!;
  } else if (token === 'D') { day = numbers[0]!; month = 1; }
  else if (token === 'M') { month = numbers[0]!; day = 1; }
  else if (token === 'Y') { year = numbers[0]!; month = 1; day = 1; }
  if (!month || !year) return null;
  const date = new Date(Date.UTC(year < 100 ? 2000 + year : year, (month || 1) - 1, day || 1));
  return Number.isNaN(date.getTime()) ? null : date;
}

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
function monthNumber(name: string): number {
  const lower = name.toLowerCase();
  const index = MONTHS.findIndex((month) => month.startsWith(lower.slice(0, 3)));
  return index < 0 ? Number(name) || 1 : index + 1;
}

/** Convert a Date into the workbook's 1900-based serial number. */
function dateToSerial(_GC: GCRoot, date: Date): number {
  const utc = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  return Math.floor(utc / 86400000) + 25569;
}
