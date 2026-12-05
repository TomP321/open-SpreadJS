import type { Workbook } from '../core-internals.ts';

/** Lists the trial's Custom Lists tab shows for a fresh workbook. */
export const BUILT_IN_CUSTOM_LISTS: string[][] = [
  ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ],
  [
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
  ],
  [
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
  ],
];

/** The workbook's own lists (`options.customList`); the four built-ins are implicit. */
export function userCustomLists(workbook: Workbook): string[][] {
  const stored: unknown = workbook?.options?.customList;
  if (!Array.isArray(stored)) return [];
  return stored
    .filter(
      (items: unknown): items is unknown[] =>
        Array.isArray(items) && items.length > 0,
    )
    .map((items) => items.map(String));
}

/** Gallery caption of a list: the trial joins the entries with commas. */
export function customListCaption(items: string[]): string {
  return items.join(',');
}

/** The trial's `List entries` box keeps one entry per line. */
export function customListEntries(items: string[]): string {
  return items.join('\n');
}

/** Parses the `List entries` box: one entry per line, empty lines ignored. */
export function parseCustomListEntries(text: string): string[] {
  return String(text ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}
