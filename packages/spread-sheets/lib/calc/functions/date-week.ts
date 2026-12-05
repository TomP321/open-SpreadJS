import { DAY, daySerial } from './date-arguments.ts';

export function weekdayNumber(date: Date, type: number): number {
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
      return ((day + 6) % 7) + 1;
    default:
      return day + 1;
  }
}

export function isoWeekNumber(date: Date): number {
  const target = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()),
  );
  const day = target.getDay() || 7;
  target.setUTCDate(target.getDate() + 4 - day);
  const yearStart = new Date(Date.UTC(target.getFullYear(), 0, 1));
  return Math.ceil(((target.getTime() - yearStart.getTime()) / DAY + 1) / 7);
}

export function weekNumber(date: Date, type: number): number {
  // Week 1 contains January 1. type 1 = week starts Sunday, type 2 = Monday.
  const startOfYear = new Date(date.getFullYear(), 0, 1);
  const weekStart = type === 2 ? 1 : 0;
  const offset = (startOfYear.getDay() - weekStart + 7) % 7;
  const dayOfYear = daySerial(date) - daySerial(startOfYear);
  return Math.floor((dayOfYear + offset) / 7) + 1;
}
