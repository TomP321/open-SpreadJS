import { lastDayOfMonth, daysInYear, addMonths } from './date-calendar.ts';
import { CalcError, dateToSerial, error, ErrorCode } from '../values.ts';

export function days360(start: Date, end: Date, european: boolean): number {
  let d1 = start.getDate();
  let d2 = end.getDate();
  if (european) {
    if (d1 === 31) d1 = 30;
    if (d2 === 31) d2 = 30;
  } else {
    if (
      d1 === 31 ||
      (d1 === lastDayOfMonth(start.getFullYear(), start.getMonth() + 1) &&
        d1 >= 30)
    )
      d1 = 30;
    if (d2 === 31 && d1 >= 30) d2 = 30;
  }
  return (
    (end.getFullYear() - start.getFullYear()) * 360 +
    (end.getMonth() - start.getMonth()) * 30 +
    (d2 - d1)
  );
}

export function yearFrac(
  start: Date,
  end: Date,
  basis: number,
): number | CalcError {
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

export function datedif(
  start: Date,
  end: Date,
  unit: string,
): number | CalcError {
  if (start > end) return error(ErrorCode.num);
  const upper = unit.toUpperCase();
  const years = end.getFullYear() - start.getFullYear();
  const months =
    years * 12 +
    (end.getMonth() - start.getMonth()) +
    (end.getDate() >= start.getDate() ? 0 : -1);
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
