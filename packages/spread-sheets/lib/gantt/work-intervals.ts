import type { Calendar, WorkDay } from './calendar.ts';

/** Intervals for a local calendar date, including date-specific work weeks.
 *
 * Trial range semantics (TASK 54 probe `.probe/t54/probe-t54-holiday.json`, steps
 * `t54-holiday`: 14 boundary cases + 13 range cases, all recorded in docs/STATUS.md):
 * a `CustomWorkWeek(workDays, start, finish)` replaces the week definition for the days whose
 * LOCAL MIDNIGHT sits in the HALF-OPEN interval `start <= dayMidnight < finish` —
 * the `start` date is covered, the `finish` date is not (`start == finish` covers nothing),
 * and a range that starts mid-day does not touch the day it starts in
 * (`Jan 7 12:00 -> Jan 8` leaves Jan 7 fully working).
 */
export function intervals(calendar: Calendar, date: Date): [number, number][] {
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const stamp = day.getTime();
  const week =
    calendar.customWorkWeeks.find((item) => {
      const first =
        item.start instanceof Date ? item.start.getTime() : Number.NaN;
      const last =
        item.finish instanceof Date ? item.finish.getTime() : Number.NaN;
      return (
        Number.isFinite(first) &&
        Number.isFinite(last) &&
        stamp >= first &&
        stamp < last
      );
    }) ?? calendar.defaultWorkWeek;
  const times: WorkDay = week.getWorkDay(day.getDay()) ?? [];
  return times
    .map<[number, number]>(({ start, end }) => {
      const from = new Date(day);
      from.setHours(start.hour, start.minute, 0, 0);
      const to = new Date(day);
      to.setHours(end.hour, end.minute, 0, 0);
      return [from.getTime(), to.getTime()];
    })
    .filter(([from, to]) => to > from)
    .sort((a, b) => a[0] - b[0]);
}

export function nextDay(date: Date, step: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + step);
}

/**
 * Clock windows of the nearest working day, copied onto `day`. The trial charges a bar that
 * begins (or ends) on a non-working day for that day as well, which is how a summary anchored on
 * a Saturday keeps its duration (`Jan 11 + 3 days = Jan 14 17:00`).
 */
export function borrowedIntervals(
  calendar: Calendar,
  day: Date,
): [number, number][] {
  for (let step = 1; step <= 7; step++) {
    for (const offset of [step, -step]) {
      const source = intervals(calendar, nextDay(day, offset));
      if (source.length)
        return source
          .map<[number, number]>(([from, to]) => {
            const first = new Date(from),
              last = new Date(to);
            const base = nextDay(day, 0);
            const start = new Date(base);
            start.setHours(
              first.getHours(),
              first.getMinutes(),
              first.getSeconds(),
              first.getMilliseconds(),
            );
            const finish = new Date(base);
            finish.setHours(
              last.getHours(),
              last.getMinutes(),
              last.getSeconds(),
              last.getMilliseconds(),
            );
            return [start.getTime(), finish.getTime()];
          })
          .sort((a, b) => a[0] - b[0]);
    }
  }
  return [];
}
