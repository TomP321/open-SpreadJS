import { GeneralFormatter, serialToDate } from '../formatter.ts';

export function formatValue(value: unknown, formatter: unknown): string {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) {
    if (formatter instanceof GeneralFormatter) return formatter.format(value);
    const format = new GeneralFormatter(
      typeof formatter === 'string' ? formatter : 'General',
    );
    return format.format(value);
  }
  if (formatter instanceof GeneralFormatter) return formatter.format(value);
  if (typeof formatter === 'string' && formatter)
    return new GeneralFormatter(formatter).format(value);
  if (typeof value === 'boolean') return String(value).toUpperCase();
  return String(value);
}

/** Number text the trial accepts: currency sign, groups of three, decimals, exponent, one percent. */
const NUMERIC_TEXT =
  /^\$?[+-]?(\d{1,3}(,\d{3})*|\d*)(\.\d+)?([eE][+-]?\d+)?%?$/;

/** Reads the trial's number text: group separators, a trailing percent, exponent and sign. */
function parseNumberText(text: string): number | undefined {
  if (!/\d/.test(text) || !NUMERIC_TEXT.test(text)) return undefined;
  const percent = text.endsWith('%');
  const core = (percent ? text.slice(0, -1) : text).replace(/[,$]/g, '');
  const value = Number(core);
  if (!Number.isFinite(value)) return undefined;
  return percent ? value / 100 : value;
}

/** True when a format string is a date/time pattern (ignoring quoted and bracket sections). */
function isDateFormat(format: string): boolean {
  const stripped = format
    .replace(/"[^"]*"/g, '')
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\\./g, '');
  return /[ymdhs]/i.test(stripped);
}

/** Date text the trial accepts: `yyyy-m-d`, `m/d/yyyy`, an ISO date-time, or a bare time. */
function parseDateText(text: string): Date | undefined {
  const iso = text.match(
    /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[T ](\d{1,2}):(\d{2})(?::(\d{2}))?)?$/,
  );
  if (iso)
    return makeDate(
      +iso[1],
      +iso[2],
      +iso[3],
      +iso[4] || 0,
      +iso[5] || 0,
      +iso[6] || 0,
    );
  const slash = text.match(
    /^(\d{1,2})\/(\d{1,2})\/(\d{4})(?: (\d{1,2}):(\d{2})(?::(\d{2}))?)?$/,
  );
  if (slash)
    return makeDate(
      +slash[3],
      +slash[1],
      +slash[2],
      +slash[4] || 0,
      +slash[5] || 0,
      +slash[6] || 0,
    );
  const time = text.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);
  // Trial value (probe f40ct3-parse2): a bare time lands on the 1899-12-30 Excel epoch.
  if (time) {
    const hour = +time[1],
      minute = +time[2],
      second = +time[3] || 0;
    if (hour <= 23 && minute <= 59 && second <= 59)
      return new Date(1899, 11, 30, hour, minute, second);
  }
  return undefined;
}

/** Builds a local date, rejecting the ones the trial leaves as text (`13/13/2024`). */
function makeDate(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
): Date | undefined {
  if (
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31 ||
    hour > 23 ||
    minute > 59 ||
    second > 59
  )
    return undefined;
  const date = new Date(year, month - 1, day, hour, minute, second);
  if (date.getMonth() !== month - 1 || date.getDate() !== day) return undefined;
  return date;
}

export function parseCellText(text: string, formatStr?: string): unknown {
  const raw = text === null || text === undefined ? '' : String(text);
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const format =
    formatStr === null || formatStr === undefined ? '' : String(formatStr);
  if (format === '@') return raw;
  const numeric = parseNumberText(trimmed);
  if (isDateFormat(format)) {
    // A date format reads a number as an Excel serial date and leaves text it cannot read.
    if (numeric !== undefined) return serialToDate(numeric);
    return parseDateText(trimmed) ?? raw;
  }
  if (numeric !== undefined) return numeric;
  if (/^(true|false)$/i.test(trimmed)) return trimmed.toLowerCase() === 'true';
  if (format && format !== 'General') return null;
  const date = parseDateText(trimmed);
  if (date) return date;
  return raw;
}
