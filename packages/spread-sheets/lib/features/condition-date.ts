import { DateCompare } from './condition-enums.ts';

export function serialDate(value: unknown): Date | null {
  if (value instanceof Date) return value;
  if (typeof value === 'number') {
    const ms = Math.round((value - 25569) * 86400000);
    return new Date(ms);
  }
  if (typeof value === 'string' && value) {
    const match = /^\/OADate\((-?[\d.]+)\)\/$/.exec(value);
    if (match) return serialDate(Number(match[1]));
    // TASK 134 (battery 5 `dvDate.ok`): the trial accepts a plain ISO date text as the expected
    // value — `createDateValidator(greaterThan, '2024-01-01')` validates a later Date as true.
    const iso = /^(\d{4})-(\d{2})-(\d{2})(?:[T ]([\d:.]+))?$/.exec(value);
    if (iso) {
      const d = new Date(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
      if (iso[4]) {
        const [hh, mm = 0, ss = 0] = iso[4].split(':').map(Number);
        d.setHours(hh, mm, ss);
      }
      return d;
    }
    if (/^\d{1,2}:\d{2}$/.test(value)) {
      const [hh, mm] = value.split(':').map(Number);
      return new Date(1970, 0, 1, hh, mm);
    }
  }
  return null;
}

export function dateCompare(
  actual: unknown,
  expected: unknown,
  operator: number,
  precise = false,
): boolean {
  const a = serialDate(actual);
  const b = serialDate(expected);
  if (!a || !b) return false;
  let av = a.getTime();
  let bv = b.getTime();
  if (!precise) {
    av = Date.UTC(a.getUTCFullYear(), a.getUTCMonth(), a.getUTCDate());
    bv = Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate());
  }
  switch (operator) {
    case DateCompare.equalsTo:
      return av === bv;
    case DateCompare.notEqualsTo:
      return av !== bv;
    case DateCompare.before:
      return av < bv;
    case DateCompare.beforeEqualsTo:
      return av <= bv;
    case DateCompare.after:
      return av > bv;
    case DateCompare.afterEqualsTo:
      return av >= bv;
    default:
      return false;
  }
}
