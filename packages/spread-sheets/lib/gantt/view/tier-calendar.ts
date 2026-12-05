const startOfDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());
const addDays = (date: Date, days: number): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
export const pad = (n: number, width = 2): string =>
  String(Math.abs(n)).padStart(width, '0');
const wholeDays = (from: Date, to: Date): number =>
  Math.round(
    (startOfDay(to).getTime() - startOfDay(from).getTime()) / 86400000,
  );
const sundayOf = (date: Date): Date =>
  addDays(startOfDay(date), -date.getDay());
const monthIndex = (date: Date): number =>
  date.getFullYear() * 12 + date.getMonth();
export const dayOfYear = (date: Date): number =>
  Math.floor(
    (startOfDay(date).getTime() -
      new Date(date.getFullYear(), 0, 1).getTime()) /
      86400000,
  ) + 1;
/** Week index in the year, weeks starting Sunday (Jan 1's week is week 1). */
export const weekOfYear = (date: Date): number =>
  Math.floor(
    (dayOfYear(date) - 1 + new Date(date.getFullYear(), 0, 1).getDay()) / 7,
  ) + 1;
export const thirdsOfMonth = (date: Date): number => {
  if (date.getDate() <= 10) return 0;
  return date.getDate() <= 20 ? 1 : 2;
};

/** Count of `kind` boundaries crossed from `anchor`'s period to `date`'s. */
export const unitCount = (kind: number, date: Date, anchor: Date): number => {
  const y = date.getFullYear();
  const a = anchor.getFullYear();
  switch (kind) {
    case 1:
      return y - a;
    case 2:
      return (
        y * 2 +
        (date.getMonth() >= 6 ? 1 : 0) -
        (a * 2 + (anchor.getMonth() >= 6 ? 1 : 0))
      );
    case 3:
      return (
        Math.floor(y * 4 + date.getMonth() / 3) -
        Math.floor(a * 4 + anchor.getMonth() / 3)
      );
    case 4:
      return monthIndex(date) - monthIndex(anchor);
    case 5:
      return (
        monthIndex(date) -
        monthIndex(anchor) +
        thirdsOfMonth(date) -
        thirdsOfMonth(anchor)
      );
    case 6:
      return Math.round(
        (sundayOf(date).getTime() - sundayOf(anchor).getTime()) /
          (7 * 86400000),
      );
    case 7:
      return wholeDays(anchor, date);
    case 8:
      return Math.floor(
        (date.getTime() - startOfDay(anchor).getTime()) / 3600000,
      );
    default:
      return Math.floor(
        (date.getTime() - startOfDay(anchor).getTime()) / 60000,
      );
  }
};
