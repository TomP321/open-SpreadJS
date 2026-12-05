import type { Calendar } from './calendar.ts';
import { intervals, nextDay, borrowedIntervals } from './work-intervals.ts';

const DAY = 86400000;

function shift(
  calendar: Calendar,
  start: Date,
  duration: number,
  borrowAnchorDay: boolean,
): Date {
  if (!Number.isFinite(duration) || Number.isNaN(start.getTime()))
    throw new RangeError('Invalid working time');
  if (duration === 0) return new Date(start);
  const direction = duration > 0 ? 1 : -1;
  let remaining = Math.abs(duration);
  let cursor = start.getTime();
  const anchor = new Date(
    start.getFullYear(),
    start.getMonth(),
    start.getDate(),
  );
  let day = anchor;
  // Guard an entirely non-working calendar instead of looping forever.
  for (let i = 0; i < 366000; i++) {
    const own = intervals(calendar, day);
    const slots = (
      own.length || !borrowAnchorDay || day.getTime() !== anchor.getTime()
        ? own
        : borrowedIntervals(calendar, day)
    ).slice();
    if (direction < 0) slots.reverse();
    for (const [from, to] of slots) {
      const position =
        direction > 0 ? Math.max(cursor, from) : Math.min(cursor, to);
      const available = direction > 0 ? to - position : position - from;
      if (available <= 0) continue;
      if (remaining <= available)
        return new Date(position + direction * remaining);
      remaining -= available;
    }
    day = nextDay(day, direction);
    cursor = direction > 0 ? day.getTime() : nextDay(day, 1).getTime();
  }
  throw new RangeError('No working time available');
}

/** Move through working intervals; duration is measured in working milliseconds. */
export function addWorkingTime(
  calendar: Calendar,
  start: Date,
  duration: number,
): Date {
  return shift(calendar, start, duration, false);
}

/** Same as `addWorkingTime`, but a bar anchored on a non-working day pays for that day too. */
export function addTaskTime(
  calendar: Calendar,
  start: Date,
  duration: number,
): Date {
  return shift(calendar, start, duration, true);
}

/** First working instant at or after `date`; the date itself when it already is working time. */
export function workingSlot(calendar: Calendar, date: Date): Date {
  if (Number.isNaN(date.getTime()))
    throw new RangeError('Invalid working time');
  let day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  for (let i = 0; i < 3660; i++) {
    for (const [from, to] of intervals(calendar, day)) {
      if (from <= date.getTime() && date.getTime() < to) return new Date(date);
      if (from > date.getTime()) return new Date(from);
    }
    day = nextDay(day, 1);
  }
  throw new RangeError('No working time available');
}

/** Measure the working time between two dates. */
export function workingTimeBetween(
  calendar: Calendar,
  start: Date,
  finish: Date,
): number {
  if (finish < start) return -workingTimeBetween(calendar, finish, start);
  if (Number.isNaN(start.getTime()) || Number.isNaN(finish.getTime()))
    throw new RangeError('Invalid working time');
  let result = 0;
  let day = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  while (day.getTime() <= finish.getTime()) {
    for (const [from, to] of intervals(calendar, day)) {
      result += Math.max(
        0,
        Math.min(to, finish.getTime()) - Math.max(from, start.getTime()),
      );
    }
    const next = nextDay(day, 1);
    if (
      next.getTime() <= day.getTime() ||
      next.getTime() - day.getTime() > 2 * DAY
    )
      throw new RangeError('Invalid calendar date');
    day = next;
  }
  return result;
}

/** Working milliseconds of the nearest working day at or after `around` (480 min for 8-12/13-17). */
export function workDayLength(calendar: Calendar, around: Date): number {
  for (let step = 0; step <= 7; step++) {
    const time = intervals(calendar, nextDay(around, step)).reduce(
      (sum, [from, to]) => sum + (to - from),
      0,
    );
    if (time > 0) return time;
  }
  return 8 * 3600000;
}
