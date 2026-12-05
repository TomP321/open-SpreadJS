export const isBlank = (value: unknown): boolean =>
  value === null || value === undefined || value === '';

export const asNumber = (value: unknown): number => {
  if (value instanceof Date) return value.getTime();
  if (typeof value === 'number') return value;
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (typeof value === 'string' && value.trim() !== '') return Number(value);
  return NaN;
};

export const asText = (value: unknown): string => {
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return value.toISOString();
  return String(value);
};

export function timeFraction(value: unknown): number {
  if (value instanceof Date) {
    const ms =
      ((value.getHours() * 60 + value.getMinutes()) * 60 + value.getSeconds()) *
        1000 +
      value.getMilliseconds();
    return ms / 86400000;
  }
  if (typeof value === 'string' && value.startsWith('/OADate('))
    value = Number(value.slice(8, -1));
  if (typeof value === 'number' && Number.isFinite(value))
    return ((value % 1) + 1) % 1;
  return NaN;
}
