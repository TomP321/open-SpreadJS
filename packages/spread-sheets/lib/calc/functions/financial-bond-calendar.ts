import { days360 } from './date-intervals.ts';
import { dateToSerial } from '../values.ts';

export function addMonths(date: Date, months: number): Date {
  const targetMonth = date.getMonth() + months;
  const year = date.getFullYear() + Math.floor(targetMonth / 12);
  const month = ((targetMonth % 12) + 12) % 12;
  const day = Math.min(
    date.getDate(),
    new Date(Date.UTC(year, month + 1, 0)).getUTCDate(),
  );
  return new Date(year, month, day);
}

export function basisDays(start: Date, end: Date, basis: number): number {
  if (basis === 0) return days360(start, end, false);
  if (basis === 4) return days360(start, end, true);
  return Math.round(dateToSerial(end) - dateToSerial(start));
}

export function yearBasis(basis: number, start: Date, end: Date): number {
  if (basis === 2) return 360;
  if (basis === 3) return 365;
  if (basis === 1) {
    const years = end.getFullYear() - start.getFullYear();
    if (years <= 0) return end.getFullYear() % 4 === 0 ? 366 : 365;
    let total = 0;
    for (let year = start.getFullYear(); year <= end.getFullYear(); year++)
      total +=
        year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 366 : 365;
    return total / (years + 1);
  }
  return 360;
}
