/** Date and time functions (SpreadJS 1899-12-30 serial epoch). */
import { Args, EvalContext, raiseError } from '../evaluate.js';
import {
  CalcError,
  ErrorCode,
  ScalarValue,
  dateToSerial,
  error,
  isError,
  normalizeNumber,
  serialToDate,
} from '../values.js';
import { type DefinedFunction, define, entries } from './common.js';
import { parseDateText } from './text.js';

const DAY = 86400000;

function daySerial(date: Date): number {
  return Math.floor(dateToSerial(date));
}

function toDateValue(value: ScalarValue): Date | CalcError {
  if (isError(value)) return value;
  if (value instanceof Date) return value;
  if (value === null) return error(ErrorCode.value);
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return error(ErrorCode.num);
    return serialToDate(value);
  }
  if (typeof value === 'string') {
    const serial = parseDateText(value);
    return serial === undefined ? error(ErrorCode.value) : serialToDate(serial);
  }
  return error(ErrorCode.value);
}

function dateArg(args: Args, index: number): Date | CalcError {
  return toDateValue(args.scalar(index));
}

function serialArg(args: Args, index: number): number | CalcError {
  const value = args.scalar(index);
  if (isError(value)) return value;
  if (value instanceof Date) return dateToSerial(value);
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const parsed = parseDateText(value);
    if (parsed !== undefined) return parsed;
  }
  return error(ErrorCode.value);
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}
function daysInYear(year: number): number {
  return isLeapYear(year) ? 366 : 365;
}
function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate(); // pure arithmetic on components
}


function lastDayOfMonth(year: number, month: number): number {
  return daysInMonth(year, month);
}

function addMonths(date: Date, months: number): Date {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  const targetMonth = month + months;
  const targetYear = year + Math.floor(targetMonth / 12);
  const normalizedMonth = ((targetMonth % 12) + 12) % 12;
  /* TASK 124 (measured): the trial's EDATE/EOMONTH treat February 1900 as a 29-day month
   * (the 1900 leap-year fiction), so clamped results land on 1900-03-01 = serial 61. */
  const last = targetYear === 1900 && normalizedMonth === 1 ? 29 : lastDayOfMonth(targetYear, normalizedMonth + 1);
  return new Date(targetYear, normalizedMonth, Math.min(day, last));
}

function weekdayNumber(date: Date, type: number): number {
  const day = date.getDay(); // 0 = Sunday
  switch (type) {
    case 1:
      return day + 1;
    case 2:
      return ((day + 6) % 7) + 1;
    case 3:
      return (day + 6) % 7;
    case 11:
      return ((day + 6) % 7) + 1;
    case 12:
      return ((day + 5) % 7) + 1;
    case 13:
      return ((day + 4) % 7) + 1;
    case 14:
      return ((day + 3) % 7) + 1;
    case 15:
      return ((day + 2) % 7) + 1;
    // TASK 124 (measured): the trial's WEEKDAY(1,16) behaves like the default Sunday-start
    // numbering (2), not the Excel 16 (Monday=1) mapping.
    case 17:
      return (day + 6) % 7 + 1;
    default:
      return day + 1;
  }
}

function weekendMask(code: number | string): boolean[] {
  // Mask indexed by UTC day (0 = Sunday).
  const masks: Record<number, boolean[]> = {
    1: [true, false, false, false, false, false, true],
    2: [true, true, false, false, false, false, false],
    3: [false, true, true, false, false, false, false],
    4: [false, false, true, true, false, false, false],
    5: [false, false, false, true, true, false, false],
    6: [false, false, false, false, true, true, false],
    7: [false, false, false, false, false, true, true],
    11: [true, false, false, false, false, false, false],
    12: [false, true, false, false, false, false, false],
    13: [false, false, true, false, false, false, false],
    14: [false, false, false, true, false, false, false],
    15: [false, false, false, false, true, false, false],
    16: [false, false, false, false, false, true, false],
    17: [false, false, false, false, false, false, true],
  };
  if (typeof code === 'string') {
    const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
    const mask = [false, false, false, false, false, false, false];
    const normalized = code.toLowerCase();
    if (normalized.length !== 7 || !/^[01]{7}$/.test(normalized))
      throw new RangeError('Invalid weekend string');
    for (let index = 0; index < 7; index++) {
      if (normalized[index] === '1') {
        // String order is Monday..Sunday.
        const day = (index + 1) % 7;
        void days;
        mask[day] = true;
      }
    }
    return mask;
  }
  return masks[code] ?? masks[1]!;
}

function isWeekend(date: Date, mask: boolean[]): boolean {
  return mask[date.getDay()]!;
}

function holidaySet(args: Args, ctx: EvalContext, index: number): Set<number> {
  const set = new Set<number>();
  if (args.isMissing(index)) return set;
  for (const entry of entries(args, ctx, index)) {
    const value = entry.value;
    if (isError(value)) raiseError(value);
    if (value instanceof Date) set.add(daySerial(value));
    else if (typeof value === 'number') set.add(Math.floor(value));
    else if (typeof value === 'string') {
      const serial = parseDateText(value);
      if (serial !== undefined) set.add(Math.floor(serial));
    }
  }
  return set;
}

function networkDays(start: Date, end: Date, mask: boolean[], holidays: Set<number>): number {
  let sign = 1;
  let from = start;
  let to = end;
  if (from > to) {
    [from, to] = [to, from];
    sign = -1;
  }
  let count = 0;
  const cursor = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const limit = new Date(to.getFullYear(), to.getMonth(), to.getDate() + 1);
  while (cursor < limit) {
    const serial = daySerial(cursor);
    if (!isWeekend(cursor, mask) && !holidays.has(serial)) count++;
    cursor.setDate(cursor.getDate() + 1);
  }
  return sign * count;
}

function workday(start: Date, days: number, mask: boolean[], holidays: Set<number>): Date {
  const direction = days >= 0 ? 1 : -1;
  let remaining = Math.abs(Math.trunc(days));
  const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  while (remaining > 0) {
    cursor.setDate(cursor.getDate() + direction);
    if (!isWeekend(cursor, mask) && !holidays.has(daySerial(cursor))) remaining--;
  }
  return cursor;
}

function days360(start: Date, end: Date, european: boolean): number {
  let d1 = start.getDate();
  let d2 = end.getDate();
  if (european) {
    if (d1 === 31) d1 = 30;
    if (d2 === 31) d2 = 30;
  } else {
    if (d1 === 31 || (d1 === lastDayOfMonth(start.getFullYear(), start.getMonth() + 1) && d1 >= 30)) d1 = 30;
    if (d2 === 31 && d1 >= 30) d2 = 30;
  }
  return (
    (end.getFullYear() - start.getFullYear()) * 360 +
    (end.getMonth() - start.getMonth()) * 30 +
    (d2 - d1)
  );
}

function yearFrac(start: Date, end: Date, basis: number): number | CalcError {
  if (start > end) [start, end] = [end, start];
  if (basis === 0) return days360(start, end, false) / 360;
  if (basis === 1) {
    const days = dateToSerial(end) - dateToSerial(start);
    const y1 = start.getFullYear();
    const y2 = end.getFullYear();
    if (y1 === y2) return days / daysInYear(y1);
    let total = 0;
    for (let year = y1; year <= y2; year++) total += daysInYear(year);
    const average = total / (y2 - y1 + 1);
    return days / average;
  }
  if (basis === 2) return (dateToSerial(end) - dateToSerial(start)) / 360;
  if (basis === 3) return (dateToSerial(end) - dateToSerial(start)) / 365;
  if (basis === 4) return days360(start, end, true) / 360;
  return error(ErrorCode.num);
}

function datedif(start: Date, end: Date, unit: string): number | CalcError {
  if (start > end) return error(ErrorCode.num);
  const upper = unit.toUpperCase();
  const years = end.getFullYear() - start.getFullYear();
  const months =
    years * 12 + (end.getMonth() - start.getMonth()) + (end.getDate() >= start.getDate() ? 0 : -1);
  const anchor = addMonths(start, months);
  switch (upper) {
    case 'Y':
      return Math.floor(months / 12);
    case 'M':
      return months;
    case 'D':
      return Math.round(dateToSerial(end) - dateToSerial(start));
    case 'YM':
      return months % 12;
    case 'MD':
      return Math.round(dateToSerial(end) - dateToSerial(anchor));
    case 'YD': {
      const anchorYear = addMonths(start, Math.floor(months / 12) * 12);
      return Math.round(dateToSerial(end) - dateToSerial(anchorYear));
    }
    default:
      // TASK 124 (measured): an invalid unit string/number answers #VALUE! (DATEDIF(1,2,3)).
      return error(ErrorCode.value);
  }
  void years;
}

function isoWeekNumber(date: Date): number {
  const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const day = target.getDay() || 7;
  target.setUTCDate(target.getDate() + 4 - day);
  const yearStart = new Date(Date.UTC(target.getFullYear(), 0, 1));
  return Math.ceil(((target.getTime() - yearStart.getTime()) / DAY + 1) / 7);
}

function weekNumber(date: Date, type: number): number {
  // Week 1 contains January 1. type 1 = week starts Sunday, type 2 = Monday.
  const startOfYear = new Date(date.getFullYear(), 0, 1);
  const weekStart = type === 2 ? 1 : 0;
  const offset = (startOfYear.getDay() - weekStart + 7) % 7;
  const dayOfYear = daySerial(date) - daySerial(startOfYear);
  return Math.floor((dayOfYear + offset) / 7) + 1;
}

function dateFromParts(args: Args): Date | CalcError | string {
  const inputYear = Math.trunc(args.number(0));
  let year = inputYear;
  const month = Math.trunc(args.number(1));
  const day = Math.trunc(args.number(2));
  if (year < 1900) year += 1900;
  const value = new Date(year, month - 1, day);
  if (Number.isNaN(value.getTime()))
    // TASK 124 (measured): an out-of-range day overflow answers the literal string
    // "/OADate(NaN)/" (DATE(1,1,10000000000)).
    return '/OADate(NaN)/';
  // TASK 124 (measured): an input year outside 1..9999 answers #NUM! (DATE(10000,1,1),
  // DATE(0,0,0), DATE(-1,1,1)); a day overflow past that threshold answers the string above.
  if (inputYear < 1 || inputYear > 9999) return error(ErrorCode.num);
  if (dateToSerial(value) < 0) return error(ErrorCode.num);
  return value;
}

export const DATE_FUNCTIONS: DefinedFunction[] = [
  define('DATE', 3, 3, (args) => dateFromParts(args)),
  define('YEAR', 1, 1, (args) => {
    const date = dateArg(args, 0);
    return isError(date) ? date : date.getFullYear();
  }),
  define('MONTH', 1, 1, (args) => {
    const date = dateArg(args, 0);
    return isError(date) ? date : date.getMonth() + 1;
  }),
  define('DAY', 1, 1, (args) => {
    const date = dateArg(args, 0);
    return isError(date) ? date : date.getDate();
  }),
  define('HOUR', 1, 1, (args) => {
    const serial = serialArg(args, 0);
    if (isError(serial)) return serial;
    const fraction = serial - Math.floor(serial);
    return Math.floor(fraction * 24 + 1e-9);
  }),
  define('MINUTE', 1, 1, (args) => {
    const serial = serialArg(args, 0);
    if (isError(serial)) return serial;
    const total = Math.round((serial - Math.floor(serial)) * 86400 * 1e6) / 1e6;
    return Math.floor((total % 3600) / 60);
  }),
  define('SECOND', 1, 1, (args) => {
    const serial = serialArg(args, 0);
    if (isError(serial)) return serial;
    const total = (serial - Math.floor(serial)) * 86400;
    return Math.floor(total % 60);
  }),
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
    if (type !== 1 && type !== 2 && type !== 21 && (type < 11 || type > 17)) return error(ErrorCode.num);
    return weekNumber(date, type === 2 || type === 21 || (type >= 11 && type <= 17) ? 2 : 1);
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
    const shifted = addMonths(new Date(date.getFullYear(), date.getMonth(), 1), Math.trunc(args.number(1)));
    // TASK 124 (measured): end of February 1900 in the trial is the fictional 1900-02-29 -> 61.
    const last =
      shifted.getFullYear() === 1900 && shifted.getMonth() === 1 ? 29 : lastDayOfMonth(shifted.getFullYear(), shifted.getMonth() + 1);
    return new Date(shifted.getFullYear(), shifted.getMonth(), last);
  }),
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
    if (dateToSerial(start) < 0 || dateToSerial(end) < 0) return error(ErrorCode.num);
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
  define('NETWORKDAYS', 2, 3, (args, ctx) => {
    const start = dateArg(args, 0);
    if (isError(start)) return start;
    const end = dateArg(args, 1);
    if (isError(end)) return end;
    // TASK 124 (measured): a negative date argument answers #NUM! (NETWORKDAYS(0,-1)).
    if (dateToSerial(start) < 0 || dateToSerial(end) < 0) return error(ErrorCode.num);
    const mask = weekendMask(1);
    return networkDays(start, end, mask, holidaySet(args, ctx, 2));
  }),
  define('NETWORKDAYS.INTL', 2, 4, (args, ctx) => {
    const start = dateArg(args, 0);
    if (isError(start)) return start;
    const end = dateArg(args, 1);
    if (isError(end)) return end;
    const weekend = args.isMissing(2) ? 1 : (args.value(2) as number | string);
    let mask: boolean[];
    try {
      const code = typeof weekend === 'string' ? weekend : Math.trunc(args.number(2));
      // TASK 124 (measured): a numeric weekend code outside 1..17 answers #NUM!
      // (NETWORKDAYS.INTL(DATE(2023,1,1),DATE(1900,2,28),DATE(2023,1,1))).
      if (typeof code === 'number' && (code < 1 || code > 17)) return error(ErrorCode.num);
      mask = weekendMask(code);
    } catch {
      return error(ErrorCode.num);
    }
    if (dateToSerial(start) < 0 || dateToSerial(end) < 0) return error(ErrorCode.num);
    return networkDays(start, end, mask, holidaySet(args, ctx, 3));
  }),
  define('WORKDAY', 2, 3, (args, ctx) => {
    const start = dateArg(args, 0);
    if (isError(start)) return start;
    const result = daySerial(workday(start, args.number(1), weekendMask(1), holidaySet(args, ctx, 2)));
    // TASK 124 (measured): a result on or before serial 0 answers #NUM! (WORKDAY(1,-1),
    // WORKDAY(100,-100)); a negative start date does too.
    if (dateToSerial(start) < 0 || result < 1) return error(ErrorCode.num);
    return result;
  }),
  define('WORKDAY.INTL', 2, 4, (args, ctx) => {
    const start = dateArg(args, 0);
    if (isError(start)) return start;
    const weekend = args.isMissing(2) ? 1 : (args.value(2) as number | string);
    let mask: boolean[];
    try {
      const code = typeof weekend === 'string' ? weekend : Math.trunc(args.number(2));
      // TASK 124 (measured): a numeric weekend code outside 1..17 answers #NUM!.
      if (typeof code === 'number' && (code < 1 || code > 17)) return error(ErrorCode.num);
      mask = weekendMask(code);
    } catch {
      return error(ErrorCode.num);
    }
    const result = daySerial(workday(start, args.number(1), mask, holidaySet(args, ctx, 3)));
    if (dateToSerial(start) < 0 || result < 1) return error(ErrorCode.num);
    return result;
  }),
  define('TODAY', 0, 0, () => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, { volatile: true }),
  define('NOW', 0, 0, () => new Date(), { volatile: true }),
  // TASK 124: DATESTRING removed — the official 19.2.5 core does not register it
  // (measured: #NAME? and absent from the global function list).
];

export { toDateValue, dateFromParts, days360, yearFrac, addMonths, daySerial, DAY };
export type { CalcError };
