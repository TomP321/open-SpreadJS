import type { DesignerApi as Designer } from '../designer-api.ts';
import { activeSheet } from '../commands/base.ts';

/* ------------------------------------------------------------ references --- */

export function columnName(col: number): string {
  let out = '';
  for (let n = col + 1; n > 0; n = Math.floor((n - 1) / 26))
    out = String.fromCharCode(65 + ((n - 1) % 26)) + out;
  return out;
}

export function columnIndex(label: string): number {
  let col = 0;
  for (const ch of label.toUpperCase()) {
    if (ch < 'A' || ch > 'Z') return NaN;
    col = col * 26 + ch.charCodeAt(0) - 64;
  }
  return col - 1;
}

/** Quote a sheet name the way spreadsheet references do when needed. */
export function sheetRef(name: string): string {
  return /^[A-Za-z_][A-Za-z0-9_.]*$/.test(name)
    ? name
    : `'${name.replace(/'/g, "''")}'`;
}

/** Parse a single-cell location ("A1", "$A$4", "Sheet2!B2") to sheet/row/col. */
export function parseLocation(
  d: Designer,
  text: string,
): { sheet: string; row: number; col: number } | null {
  const match = /^(?:(.+)!)?\$?([A-Za-z]{1,3})\$?(\d+)$/.exec(
    String(text ?? '').trim(),
  );
  if (!match) return null;
  const col = columnIndex(match[2]!);
  const row = Number(match[3]) - 1;
  if (Number.isNaN(col) || row < 0) return null;
  const sheet = match[1]
    ? match[1].replace(/^'|'$/g, '').replace(/''/g, "'")
    : activeSheet(d).name();
  return { sheet, row, col };
}
