import { define, type DefinedFunction } from './common.ts';
import {
  isError,
  dateToSerial,
  error,
  ErrorCode,
  parseNumberText,
  numberToText,
} from '../values.ts';
import { textArg, integerArg } from './text-arguments.ts';
import { parseDateText } from './text-date-parser.ts';
import { GeneralFormatter } from '../../formatter.ts';

export const TEXT_FORMAT_FUNCTIONS: DefinedFunction[] = [
  define('VALUE', 1, 1, (args) => {
    const value = args.value(0);
    if (isError(value)) return value;
    if (typeof value === 'number') return value;
    if (value instanceof Date) return dateToSerial(value);
    if (typeof value === 'boolean') return error(ErrorCode.value);
    const text = textArg(args, 0).trim();
    if (!text) return error(ErrorCode.value);
    const percent = text.endsWith('%');
    const numeric = parseNumberText(text);
    if (numeric !== undefined) return percent ? numeric : numeric;
    const serial = parseDateText(text);
    if (serial !== undefined) return serial;
    return error(ErrorCode.value);
  }),
  define('TEXT', 2, 2, (args) => {
    const value = args.value(0);
    if (isError(value)) return value;
    if (typeof value === 'string') {
      const parsed = parseNumberText(value);
      if (parsed === undefined) return value;
    }
    const format = textArg(args, 1);
    const numeric =
      value instanceof Date ? dateToSerial(value) : args.number(0);
    if (/^general$/i.test(format)) return numberToText(numeric);
    if (!format) return '';
    try {
      return new GeneralFormatter(format).format(numeric);
    } catch {
      return error(ErrorCode.value);
    }
  }),
  define('FIXED', 1, 3, (args) => {
    const value = args.number(0);
    // TASK 124 (measured): the trial clamps a negative num_digits to 0 (`FIXED(0,-1)` -> "0").
    const decimals = Math.max(0, integerArg(args, 1, 2));
    const noCommas = args.isMissing(2) ? false : args.boolean(2);
    const format = `${noCommas ? '' : '#,##'}0${decimals ? '.' + '0'.repeat(decimals) : ''}`;
    return new GeneralFormatter(format).format(value);
  }),
  define('DOLLAR', 1, 2, (args) => {
    const value = args.number(0);
    const decimals = integerArg(args, 1, 2);
    // TASK 124 (measured): a negative decimals argument formats with zero decimals (DOLLAR(0,-1) -> "$0").
    if (decimals < 0) {
      return new GeneralFormatter('$#,##0')
        .format(value)
        .replace(/(\.\d*?)0+$/, '$1')
        .replace(/\.$/, '');
    }
    const format = `$#,##0${decimals ? '.' + '0'.repeat(decimals) : ''}`;
    try {
      /* TASK 124 (measured): the trial's DOLLAR drops trailing fraction zeros (`1` -> "$1",
       * not "$1.00"). */
      return new GeneralFormatter(format)
        .format(value)
        .replace(/(\.\d*?)0+$/, '$1')
        .replace(/\.$/, '');
    } catch {
      return error(ErrorCode.value);
    }
  }),
];
