import type { Worksheet } from '../core-internals.ts';

export function cellDiffers(
  sheet: Worksheet,
  row: number,
  col: number,
  aboveRow: number,
  aboveCol: number,
): boolean {
  const a = sheet.getValue(row, col);
  const b = sheet.getValue(aboveRow, aboveCol);
  if (a === b) return false;
  if (a == null || b == null) return true;
  return String(a) !== String(b);
}
