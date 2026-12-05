import { GeneralFormatter } from '../formatter.ts';

export function formatDate(
  value: unknown,
  format = 'yyyy/mm/dd hh:mm',
  culture?: string,
): string | null {
  if (value == null || value === '' || value === 0) return null;
  let date: Date;
  if (value instanceof Date) date = value;
  else if (
    (typeof value === 'number' || typeof value === 'string') &&
    Number.isFinite(Number(value))
  ) {
    if (Number(value) === 0) return null;
    date = dateFromSerial(Number(value));
  } else return null;
  if (Number.isNaN(date.getTime())) return null;
  if (date.getFullYear() < 1900) {
    const surrogate = new Date(date);
    surrogate.setFullYear(2000);
    return new GeneralFormatter(format, culture)
      .format(surrogate)
      .replace(/2000/g, String(date.getFullYear()));
  }
  return new GeneralFormatter(format, culture).format(date);
}
export function parseDate(
  value: unknown,
  format = 'yyyy/mm/dd hh:mm',
  culture?: string,
): Date | undefined {
  if (value instanceof Date)
    return Number.isNaN(value.getTime()) ? undefined : value;
  if (typeof value !== 'string' || !value.trim()) return undefined;
  const text = value.trim();
  if (/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(text))
    return dateFromSerial(Number(text));
  let input = text;
  if (/^d{1,2}[^a-z]*m/i.test(format)) {
    input = text.replace(
      /^(\d{1,2})([-/.])(\d{1,2})([-/.])(\d{2,4})/,
      '$3$2$1$4$5',
    );
  }
  const parsed = new GeneralFormatter(format, culture).parse(input);
  return parsed instanceof Date ? parsed : undefined;
}

function dateFromSerial(serial: number): Date {
  const date = new Date(Date.UTC(1899, 11, 30) + serial * 86400000);
  return new Date(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    date.getUTCHours(),
    date.getUTCMinutes(),
    date.getUTCSeconds(),
    date.getUTCMilliseconds(),
  );
}
