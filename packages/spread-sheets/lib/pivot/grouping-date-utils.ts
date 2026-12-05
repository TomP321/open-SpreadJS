export const MONTHS = [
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
const UNIT_NAMES: Record<number, string> = {
  3: 'Days',
  4: 'Months',
  5: 'Quarters',
  6: 'Years',
};

export function dateGroupName(unit: number, origin: string): string {
  return `${UNIT_NAMES[unit] ?? 'Years'} (${origin})`;
}
export function usDate(value: Date): string {
  return `${value.getMonth() + 1}/${value.getDate()}/${value.getFullYear()}`;
}

export function isoLocal(value: Date): string {
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}T${pad(value.getHours())}:${pad(value.getMinutes())}:${pad(value.getSeconds())}`;
}

/** True when both endpoints are plain midnight dates (the usual case). */
export function dayOf(value: Date): number {
  return Math.floor(
    new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime() /
      86400000,
  );
}

export function epochOf(value: unknown): number | null {
  if (value instanceof Date) return value.getTime();
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}
export function groupNameOf(unit: number): string {
  if (unit === 6) return 'years';
  if (unit === 5) return 'quarters';
  if (unit === 4) return 'months';
  return 'days';
}
