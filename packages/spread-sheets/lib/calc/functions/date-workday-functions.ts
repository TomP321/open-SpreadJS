import { define, type DefinedFunction } from './common.ts';
import { dateArg, daySerial } from './date-arguments.ts';
import { isError, dateToSerial, error, ErrorCode } from '../values.ts';
import { weekendMask, holidaySet } from './date-holidays.ts';
import { networkDays, workday } from './date-workdays.ts';

export const DATE_WORKDAY_FUNCTIONS: DefinedFunction[] = [
  define('NETWORKDAYS', 2, 3, (args, ctx) => {
    const start = dateArg(args, 0);
    if (isError(start)) return start;
    const end = dateArg(args, 1);
    if (isError(end)) return end;
    // TASK 124 (measured): a negative date argument answers #NUM! (NETWORKDAYS(0,-1)).
    if (dateToSerial(start) < 0 || dateToSerial(end) < 0)
      return error(ErrorCode.num);
    const mask = weekendMask(1);
    return networkDays(start, end, mask, holidaySet(args, ctx, 2));
  }),
  define('NETWORKDAYS.INTL', 2, 4, (args, ctx) => {
    const start = dateArg(args, 0);
    if (isError(start)) return start;
    const end = dateArg(args, 1);
    if (isError(end)) return end;
    const weekend = args.isMissing(2) ? 1 : args.value(2);
    let mask: boolean[];
    try {
      const code =
        typeof weekend === 'string' ? weekend : Math.trunc(args.number(2));
      // TASK 124 (measured): a numeric weekend code outside 1..17 answers #NUM!
      // (NETWORKDAYS.INTL(DATE(2023,1,1),DATE(1900,2,28),DATE(2023,1,1))).
      if (typeof code === 'number' && (code < 1 || code > 17))
        return error(ErrorCode.num);
      mask = weekendMask(code);
    } catch {
      return error(ErrorCode.num);
    }
    if (dateToSerial(start) < 0 || dateToSerial(end) < 0)
      return error(ErrorCode.num);
    return networkDays(start, end, mask, holidaySet(args, ctx, 3));
  }),
  define('WORKDAY', 2, 3, (args, ctx) => {
    const start = dateArg(args, 0);
    if (isError(start)) return start;
    const result = daySerial(
      workday(start, args.number(1), weekendMask(1), holidaySet(args, ctx, 2)),
    );
    // TASK 124 (measured): a result on or before serial 0 answers #NUM! (WORKDAY(1,-1),
    // WORKDAY(100,-100)); a negative start date does too.
    if (dateToSerial(start) < 0 || result < 1) return error(ErrorCode.num);
    return result;
  }),
  define('WORKDAY.INTL', 2, 4, (args, ctx) => {
    const start = dateArg(args, 0);
    if (isError(start)) return start;
    const weekend = args.isMissing(2) ? 1 : args.value(2);
    let mask: boolean[];
    try {
      const code =
        typeof weekend === 'string' ? weekend : Math.trunc(args.number(2));
      // TASK 124 (measured): a numeric weekend code outside 1..17 answers #NUM!.
      if (typeof code === 'number' && (code < 1 || code > 17))
        return error(ErrorCode.num);
      mask = weekendMask(code);
    } catch {
      return error(ErrorCode.num);
    }
    const result = daySerial(
      workday(start, args.number(1), mask, holidaySet(args, ctx, 3)),
    );
    if (dateToSerial(start) < 0 || result < 1) return error(ErrorCode.num);
    return result;
  }),
];
