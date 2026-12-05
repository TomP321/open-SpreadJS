function relativeOffset(
  type: number,
  current: number,
  previous: number,
): number {
  if (type === current) return 0;
  if (type === previous) return -1;
  return 1;
}

/**
 * Dynamic date windows (trial AutoFilter choices: a `dateExCondition` without an
 * `expectTypeId`, `expected` = `DateOccurringType` value). Weeks are Sunday
 * based, like the trial's default culture.
 */
export function dynamicDateOccurs(
  type: number,
  date: Date,
  now = new Date(),
): boolean {
  const day = 86400000;
  const midnight = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const today = midnight(now);
  const target = midnight(date);
  const weekStart = today - new Date(today).getDay() * day;
  const monthWindow = (months: number) => ({
    start: new Date(now.getFullYear(), now.getMonth() + months, 1).getTime(),
    end: new Date(now.getFullYear(), now.getMonth() + months + 1, 1).getTime(),
  });
  switch (type) {
    case 0:
      return target === today; // today
    case 1:
      return target === today - day; // yesterday
    case 2:
      return target === today + day; // tomorrow
    case 3:
      return target >= today - 7 * day && target <= today; // last 7 days
    case 4:
    case 5:
    case 6: {
      const w = monthWindow(relativeOffset(type, 4, 5));
      return target >= w.start && target < w.end;
    }
    case 7:
    case 8:
    case 9: {
      const offset = relativeOffset(type, 7, 8) * 7 * day;
      return (
        target >= weekStart + offset && target < weekStart + offset + 7 * day
      );
    }
    case 10:
    case 11:
    case 12: {
      const quarter =
        Math.floor(now.getMonth() / 3) + relativeOffset(type, 11, 12);
      const start = new Date(now.getFullYear(), quarter * 3, 1).getTime();
      const end = new Date(now.getFullYear(), quarter * 3 + 3, 1).getTime();
      return target >= start && target < end;
    }
    case 13:
    case 14:
    case 15: {
      const year = now.getFullYear() + relativeOffset(type, 14, 15);
      return (
        target >= new Date(year, 0, 1).getTime() &&
        target < new Date(year + 1, 0, 1).getTime()
      );
    }
    default:
      return false;
  }
}
