import { define, type DefinedFunction } from './common.ts';
import { parseDateText } from './text-date-parser.ts';
import { error, ErrorCode, serialToDate } from '../values.ts';
import { DAY } from './date-arguments.ts';

export const DATE_SERIAL_FUNCTIONS: DefinedFunction[] = [
  define('DATEVALUE', 1, 1, (args) => {
    const text = args.text(0);
    const serial = parseDateText(text);
    if (serial === undefined) return error(ErrorCode.value);
    /* TASK 124 (measured): DATEVALUE answers the Excel-fiction serials for dates before
     * 1900-03-01 (1900-01-01 -> 1, 1900-02-28 -> 59) while DATE answers the plain
     * 1899-12-30-epoch serials (1900-01-01 -> 2, 1900-02-28 -> 60). */
    const whole = Math.floor(serial);
    return whole < 61 ? whole - 1 : whole;
  }),
  define('TIMEVALUE', 1, 1, (args) => {
    const text = args.text(0);
    const serial = parseDateText(text);
    return serial === undefined ? error(ErrorCode.value) : serial;
  }),
  define('TIME', 3, 3, (args) => {
    const hours = Math.trunc(args.number(0));
    const minutes = Math.trunc(args.number(1));
    const seconds = Math.trunc(args.number(2));
    const total = hours * 3600 + minutes * 60 + seconds;
    return serialToDate((total * 1000) / DAY); // wall-clock TIME result (total is seconds)
  }),
];
