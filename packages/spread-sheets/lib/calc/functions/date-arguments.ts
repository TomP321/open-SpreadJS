import {
  dateToSerial,
  ScalarValue,
  CalcError,
  isError,
  error,
  ErrorCode,
  serialToDate,
} from '../values.ts';
import { parseDateText } from './text-date-parser.ts';
import { Args } from '../evaluate.ts';

export const DAY = 86400000;

export function daySerial(date: Date): number {
  return Math.floor(dateToSerial(date));
}

export function toDateValue(value: ScalarValue): Date | CalcError {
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

export function dateArg(args: Args, index: number): Date | CalcError {
  return toDateValue(args.scalar(index));
}

export function serialArg(args: Args, index: number): number | CalcError {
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

export function dateFromParts(args: Args): Date | CalcError | string {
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
