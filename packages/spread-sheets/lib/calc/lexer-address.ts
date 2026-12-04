import { needsSheetQuotes } from './sheet-name.ts';

export const MAX_COL = 16384;
export const MAX_ROW = 1048576;

export function columnIndex(letters: string): number {
  let col = 0;
  for (const ch of letters.toUpperCase()) {
    col = col * 26 + ch.charCodeAt(0) - 64;
    if (col > MAX_COL) return -1;
  }
  return col - 1;
}
export function columnLabel(col: number): string {
  let label = '';
  for (let n = col + 1; n > 0; n = Math.floor((n - 1) / 26))
    label = String.fromCharCode(65 + ((n - 1) % 26)) + label;
  return label;
}
export function formatSheetName(name: string): string {
  return needsSheetQuotes(name) ? `'${name.replace(/'/g, "''")}'` : name;
}
