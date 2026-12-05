import { daySerial } from './date-arguments.ts';
import { isWeekend } from './date-holidays.ts';

export function networkDays(
  start: Date,
  end: Date,
  mask: boolean[],
  holidays: Set<number>,
): number {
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

export function workday(
  start: Date,
  days: number,
  mask: boolean[],
  holidays: Set<number>,
): Date {
  const direction = days >= 0 ? 1 : -1;
  let remaining = Math.abs(Math.trunc(days));
  const cursor = new Date(
    start.getFullYear(),
    start.getMonth(),
    start.getDate(),
  );
  while (remaining > 0) {
    cursor.setDate(cursor.getDate() + direction);
    if (!isWeekend(cursor, mask) && !holidays.has(daySerial(cursor)))
      remaining--;
  }
  return cursor;
}
