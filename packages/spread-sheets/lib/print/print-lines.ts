import type { Worksheet } from '../worksheet.ts';
import { printPageStarts } from './page-starts.ts';

const printLineCache = new WeakMap<
  Worksheet,
  { rows: number[]; cols: number[] }
>();

/** Row/column indices starting a new page, for the on-screen print line. */
export function getPrintLines(sheet: Worksheet): {
  rows: number[];
  cols: number[];
} {
  const cached = printLineCache.get(sheet);
  if (cached) return cached;
  const value = printPageStarts(sheet);
  printLineCache.set(sheet, value);
  return value;
}

export function invalidatePrintLines(sheet?: Worksheet): void {
  if (sheet) printLineCache.delete(sheet);
}
