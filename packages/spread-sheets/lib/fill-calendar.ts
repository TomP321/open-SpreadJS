const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const MONTHS_FULL = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const WEEK_DAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];
// TASK 155 item 4 (probe `.probe/t155/a-before.json`, trial `fill_mon`/`fill_sat`/`fill_tue3`):
// the trial also cycles ABBREVIATED weekday names: `Mon` fills Mon, Tue, Wed, Thu, Fri, Sat, Sun,
// Mon; `Sat` continues to Sun, Mon, Tue; `Tue,Wed` continues Thu, Fri, Sat.
const WEEK_DAYS_ABBR = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const mod = (n: number, count: number): number =>
  ((n % count) + count) % count;

/**
 * TASK 155 item 4: the calendar-name cycle shared by the `fillAuto` API detector and the UI
 * drag-fill series (`interaction.seriesValue`): month names (full and abbreviated) and weekday
 * names (full and abbreviated) continue along the calendar list in both directions.
 * Returns the list containing ALL the line values, or null.
 */
export function calendarCycle(values: unknown[]): string[] | null {
  if (!values.length || !values.every((v) => typeof v === 'string'))
    return null;
  for (const list of [MONTH_NAMES, MONTHS_FULL, WEEK_DAYS, WEEK_DAYS_ABBR])
    if (values.every((v) => list.includes(v))) return list;
  return null;
}
