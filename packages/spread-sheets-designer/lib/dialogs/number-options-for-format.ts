import {
  DATE_TYPE_FORMATS,
  TIME_TYPE_FORMATS,
  FRACTION_TYPE_FORMATS,
  SPECIAL_TYPE_FORMATS,
  type NumberOptions,
} from './number-format-data.ts';
import { LOCALE_ID } from './number-format-tokens.ts';

/** Locale tags the trial prefixes codes with: `[$$-409]`, `[$-409]`, `[¥-804]`, ... */
const LOCALE_TAG = /^\[(?:\$\$?|[¥₩])+-[0-9a-fA-F]+\]/;

/** Category the trial shows when opening the dialog on a cell with this formatter. */
export function numberCategoryForFormat(input: string): string {
  const code = String(input ?? '').replace(LOCALE_TAG, '');
  if (!code || code === 'General') return 'General';
  const typeOf = (list: string[]): number => list.indexOf(code);
  let idx = typeOf(DATE_TYPE_FORMATS);
  if (idx >= 0 && !TIME_TYPE_FORMATS.includes(code)) return 'Date';
  idx = typeOf(TIME_TYPE_FORMATS);
  if (idx >= 0 && typeOf(DATE_TYPE_FORMATS) < 0) return 'Time';
  idx = typeOf(FRACTION_TYPE_FORMATS);
  if (idx >= 0) return 'Fraction';
  idx = typeOf(SPECIAL_TYPE_FORMATS);
  if (idx >= 0) return 'Special';
  if (code === '@') return 'Text';
  if (code.startsWith('_(')) return 'Accounting';
  if (/[$¥₩]/.test(input)) return 'Currency';
  if (code.includes('%')) return 'Percentage';
  if (/[eE][+-]0/.test(code)) return 'Scientific';
  if (/\//.test(code) && /[?]/.test(code)) return 'Fraction';
  if (/[ymdhs]/i.test(code))
    return /[hs]/.test(code) && !/[ym]/i.test(code) ? 'Time' : 'Date';
  return 'Number';
}

/** Inverse of numberFormatterFor: the option values implied by a formatter (dialog loading). */
export function numberOptionsForFormat(input: string): NumberOptions {
  const code = String(input ?? '').replace(LOCALE_TAG, '');
  const out: NumberOptions = {};
  const decimals = code.match(/0\.(0+)/)?.[1].length;
  out.decimals = decimals === undefined ? 2 : Math.min(30, decimals);
  out.separator = code.includes(',##0');
  out.negative = 0;
  const second = code.split(';')[1];
  if (second) {
    const red = second.startsWith('[Red]');
    const rest = red ? second.slice(5) : second;
    out.negative = (rest.startsWith('(') ? 2 : 0) + (red ? 1 : 0);
  }
  if (input.includes('₩')) out.symbol = 4;
  else if (input.includes('¥')) out.symbol = input.startsWith('[¥') ? 3 : 2;
  else if (/^\[\$\$-/.test(input)) out.symbol = 1;
  else if (/^\[\$?-/.test(input)) out.symbol = 0;
  else if (code.includes('$')) out.symbol = 1;
  else if (/^[#0_]/.test(code)) out.symbol = 0;
  else out.symbol = 1;
  const localeMatch = input.match(/-(\w+)\]/);
  out.locale = Math.max(0, LOCALE_ID.indexOf(localeMatch?.[1] ?? '409'));
  const dateIdx = DATE_TYPE_FORMATS.indexOf(code);
  const timeIdx = TIME_TYPE_FORMATS.indexOf(code);
  const fracIdx = FRACTION_TYPE_FORMATS.indexOf(code);
  const specialIdx = SPECIAL_TYPE_FORMATS.indexOf(code);
  if (specialIdx >= 0) out.type = specialIdx;
  else if (fracIdx >= 0) out.type = fracIdx;
  else if (timeIdx >= 0 && dateIdx < 0) out.type = timeIdx;
  else if (dateIdx >= 0) out.type = dateIdx;
  else out.type = 0;
  out.locale = 0;
  return out;
}
