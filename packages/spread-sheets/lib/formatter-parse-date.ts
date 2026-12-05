import type { FormatterState } from './formatter-state.ts';
import type { CultureInfo } from './culture.ts';

export const parseDateMethods = {
  parseDate(
    this: FormatterState,
    text: string,
    culture: CultureInfo,
  ): Date | null {
    const time = text.match(
      /^(\d{1,2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?\s*(AM|PM)?$/i,
    );
    if (time) {
      let hour = Number(time[1]);
      const minute = Number(time[2]),
        second = Number(time[3] ?? 0);
      if (time[5]) {
        if (hour < 1 || hour > 12) return null;
        hour = (hour % 12) + (time[5].toUpperCase() === 'PM' ? 12 : 0);
      }
      if (hour > 23 || minute > 59 || second > 59) return null;
      return new Date(
        1899,
        11,
        30,
        hour,
        minute,
        second,
        Math.round(Number('0.' + (time[4] ?? 0)) * 1000),
      );
    }
    const parts = text.match(
      /^(\d{1,4})[-/.](\d{1,2})[-/.](\d{1,4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*(AM|PM))?)?$/i,
    );
    if (parts) {
      const order = (
        culture.DateTimeFormat.shortDatePattern ?? 'M/d/yyyy'
      ).toLowerCase();
      let y: number, m: number, d: number;
      if (parts[1].length === 4) {
        y = +parts[1];
        m = +parts[2];
        d = +parts[3];
      } else {
        y = +parts[3];
        m = +(order.startsWith('d') ? parts[2] : parts[1]);
        d = +(order.startsWith('d') ? parts[1] : parts[2]);
      }
      if (y < 100) y += y < 30 ? 2000 : 1900;
      let h = +(parts[4] ?? 0);
      if (parts[7]) h = (h % 12) + (parts[7].toUpperCase() === 'PM' ? 12 : 0);
      const result = new Date(
        y,
        m - 1,
        d,
        h,
        +(parts[5] ?? 0),
        +(parts[6] ?? 0),
      );
      return result.getFullYear() === y &&
        result.getMonth() === m - 1 &&
        result.getDate() === d &&
        h < 24 &&
        +(parts[5] ?? 0) < 60 &&
        +(parts[6] ?? 0) < 60
        ? result
        : null;
    }
    /* TASK 114: a day/month (or month/day) pair without a year — the official's "25/11" and
     * "25-11" under it-IT read as 25 November of the CURRENT year (day first, exactly like the
     * full forms above); en-US keeps month first. An impossible pair (month > 12) stays text. */
    const partial = text.match(/^(\d{1,2})[-/](\d{1,2})$/);
    if (partial) {
      const order = (
        culture.DateTimeFormat.shortDatePattern ?? 'M/d/yyyy'
      ).toLowerCase();
      const a = +partial[1],
        b = +partial[2];
      const m = order.startsWith('d') ? b : a;
      const d = order.startsWith('d') ? a : b;
      const y = new Date().getFullYear();
      const date = new Date(y, m - 1, d);
      if (
        date.getFullYear() === y &&
        date.getMonth() === m - 1 &&
        date.getDate() === d
      )
        return date;
      return null;
    }
    const monthText = text.match(
      /^(?:(\d{1,2})[\s-]+)?([\p{L}]+)[\s-]+(\d{1,4})(?:,?\s+(\d{2,4}))?$/u,
    );
    if (monthText) {
      const months = culture.DateTimeFormat.monthNames ?? [],
        abbr = culture.DateTimeFormat.abbreviatedMonthNames ?? [];
      const m = months.findIndex(
        (x) => x.toLowerCase() === monthText[2].toLowerCase(),
      );
      const index =
        m >= 0
          ? m
          : abbr.findIndex(
              (x) => x.toLowerCase() === monthText[2].toLowerCase(),
            );
      if (index >= 0) {
        const d = Number(monthText[1] ?? monthText[3]),
          y = Number(
            monthText[4] ??
              (monthText[1] ? monthText[3] : new Date().getFullYear()),
          );
        const date = new Date(y, index, d);
        if (date.getDate() === d) return date;
      }
    }
    return null;
  },
};
