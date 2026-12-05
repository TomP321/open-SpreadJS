import { needsSheetQuotes } from '../calc/sheet-name.ts';

/** Hundredths of an inch -> CSS pixels at 96 dpi. */
export const HUNDREDTHS_TO_PX = 0.96;

export function paperSizePx(hundredths: number): number {
  return hundredths * HUNDREDTHS_TO_PX;
}

/** Column index to A1 letters. */
export function colLetters(index: number): string {
  let letters = '',
    n = index;
  for (; n >= 0; n = Math.floor(n / 26) - 1)
    letters = String.fromCharCode(65 + (n % 26)) + letters;
  return letters;
}

/** Quote a sheet name for use inside a formula reference (TASK 157: the trial quotes exactly
 *  when the name could be read as a reference token — see calc/sheet-name.ts). */
export function quoteSheetName(name: string): string {
  return needsSheetQuotes(name) ? `'${name.replaceAll("'", "''")}'` : name;
}

/** Build the `Sheet!$A$1:$B$2` formula string for an inclusive 0-based range. */
export function printAreaFormula(
  sheetName: string,
  row1: number,
  col1: number,
  row2: number,
  col2: number,
): string {
  const start = `$${colLetters(col1)}$${row1 + 1}`;
  // Trial (TASK 75 sweep): a one-cell print area keeps the single-address form.
  const end =
    row1 === row2 && col1 === col2 ? '' : `:$${colLetters(col2)}$${row2 + 1}`;
  return `${quoteSheetName(sheetName)}!${start}${end}`;
}
