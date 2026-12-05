import { define, type DefinedFunction } from './common.ts';
import { dateArg } from './date-arguments.ts';
import { isError, error, ErrorCode } from '../values.ts';
import { weekdayNumber, weekNumber, isoWeekNumber } from './date-week.ts';
import { addMonths, lastDayOfMonth } from './date-calendar.ts';

export const DATE_CALENDAR_FUNCTIONS: DefinedFunction[] = [
  define('WEEKDAY', 1, 2, (args) => {
    const date = dateArg(args, 0);
    if (isError(date)) return date;
    const type = args.isMissing(1) ? 1 : Math.trunc(args.number(1));
    // TASK 124 (measured): return_type outside 1..17 answers #NUM! (WEEKDAY(0,-1),
    // WEEKDAY(DATE(2023,1,1),DATE(1900,2,28))).
    if (type < 1 || type > 17) return error(ErrorCode.num);
    return weekdayNumber(date, type);
  }),
  define('WEEKNUM', 1, 2, (args) => {
    const date = dateArg(args, 0);
    if (isError(date)) return date;
    const type = args.isMissing(1) ? 1 : Math.trunc(args.number(1));
    // TASK 124 (measured): WEEKNUM accepts return types 1, 2 and 11..21; others answer #NUM!.
    if (type !== 1 && type !== 2 && type !== 21 && (type < 11 || type > 17))
      return error(ErrorCode.num);
    return weekNumber(
      date,
      type === 2 || type === 21 || (type >= 11 && type <= 17) ? 2 : 1,
    );
  }),
  define('ISOWEEKNUM', 1, 1, (args) => {
    const date = dateArg(args, 0);
    return isError(date) ? date : isoWeekNumber(date);
  }),
  define('EDATE', 2, 2, (args) => {
    const date = dateArg(args, 0);
    if (isError(date)) return date;
    return addMonths(date, Math.trunc(args.number(1)));
  }),
  define('EOMONTH', 2, 2, (args) => {
    const date = dateArg(args, 0);
    if (isError(date)) return date;
    const shifted = addMonths(
      new Date(date.getFullYear(), date.getMonth(), 1),
      Math.trunc(args.number(1)),
    );
    // TASK 124 (measured): end of February 1900 in the trial is the fictional 1900-02-29 -> 61.
    const last =
      shifted.getFullYear() === 1900 && shifted.getMonth() === 1
        ? 29
        : lastDayOfMonth(shifted.getFullYear(), shifted.getMonth() + 1);
    return new Date(shifted.getFullYear(), shifted.getMonth(), last);
  }),
];
