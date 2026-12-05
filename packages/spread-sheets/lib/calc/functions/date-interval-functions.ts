import { define, type DefinedFunction } from './common.ts';
import { serialArg, dateArg } from './date-arguments.ts';
import {
  isError,
  error,
  ErrorCode,
  dateToSerial,
  normalizeNumber,
} from '../values.ts';
import { days360, datedif, yearFrac } from './date-intervals.ts';

export const DATE_INTERVAL_FUNCTIONS: DefinedFunction[] = [
  define('DAYS', 2, 2, (args) => {
    const end = serialArg(args, 0);
    if (isError(end)) return end;
    const start = serialArg(args, 1);
    if (isError(start)) return start;
    // TASK 124 (measured): a negative date argument answers #NUM! (DAYS(0,-1)).
    if (end < 0 || start < 0) return error(ErrorCode.num);
    return Math.trunc(end) - Math.trunc(start);
  }),
  define('DAYS360', 2, 3, (args) => {
    const start = dateArg(args, 0);
    if (isError(start)) return start;
    const end = dateArg(args, 1);
    if (isError(end)) return end;
    // TASK 124 (measured): a negative date argument answers #NUM! (DAYS360(0,-1)).
    if (dateToSerial(start) < 0 || dateToSerial(end) < 0)
      return error(ErrorCode.num);
    const european = args.isMissing(2) ? false : args.boolean(2);
    return days360(start, end, european);
  }),
  define('DATEDIF', 3, 3, (args) => {
    const start = dateArg(args, 0);
    if (isError(start)) return start;
    const end = dateArg(args, 1);
    if (isError(end)) return end;
    return datedif(start, end, args.text(2));
  }),
  define('YEARFRAC', 2, 3, (args) => {
    const start = dateArg(args, 0);
    if (isError(start)) return start;
    const end = dateArg(args, 1);
    if (isError(end)) return end;
    const basis = args.isMissing(2) ? 0 : Math.trunc(args.number(2));
    const result = yearFrac(start, end, basis);
    return isError(result) ? result : normalizeNumber(result);
  }),
];
