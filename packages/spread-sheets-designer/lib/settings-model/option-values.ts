import type { SettingValue } from './types.ts';

export const numeric = (value: unknown, fallback: number): number =>
  Number.isFinite(Number(value)) ? Number(value) : fallback;
/** `GC.Spread.Sheets.SheetArea.colHeader` / `.rowHeader` — the header areas. */
export const COL_HEADER_AREA = 1;
export const ROW_HEADER_AREA = 2;
export const scalar = (value: unknown): SettingValue => {
  if (
    typeof value === 'boolean' ||
    typeof value === 'number' ||
    typeof value === 'string'
  )
    return value;
  return value === undefined ? false : String(value);
};
