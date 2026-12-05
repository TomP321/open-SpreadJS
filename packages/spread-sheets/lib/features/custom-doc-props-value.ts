import type { JsonRecord } from '../serialization.ts';

/** The OOXML value record the trial writes for each property type. */
export function vtRecord(value: string | number | boolean | Date): JsonRecord {
  if (typeof value === 'boolean')
    return { 'vt:bool': value ? 'true' : 'false' };
  if (typeof value === 'number')
    return Number.isInteger(value)
      ? { 'vt:i4': String(value) }
      : { 'vt:r8': String(value) };
  if (value instanceof Date) return { 'vt:lpwstr': value.toISOString() };
  return { 'vt:lpwstr': String(value) };
}
export function decodeVt(
  key: string,
  value: unknown,
): string | number | boolean {
  if (key === 'vt:bool') return String(value) === 'true';
  if (key === 'vt:i4' || key === 'vt:r8') return Number(value);
  return String(value);
}
