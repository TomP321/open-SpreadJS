function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}
export function daysInYear(year: number): number {
  return isLeapYear(year) ? 366 : 365;
}
function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate(); // pure arithmetic on components
}

export function lastDayOfMonth(year: number, month: number): number {
  return daysInMonth(year, month);
}

export function addMonths(date: Date, months: number): Date {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  const targetMonth = month + months;
  const targetYear = year + Math.floor(targetMonth / 12);
  const normalizedMonth = ((targetMonth % 12) + 12) % 12;
  /* TASK 124 (measured): the trial's EDATE/EOMONTH treat February 1900 as a 29-day month
   * (the 1900 leap-year fiction), so clamped results land on 1900-03-01 = serial 61. */
  const last =
    targetYear === 1900 && normalizedMonth === 1
      ? 29
      : lastDayOfMonth(targetYear, normalizedMonth + 1);
  return new Date(targetYear, normalizedMonth, Math.min(day, last));
}
