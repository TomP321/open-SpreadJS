import type { DesignerApi as Designer } from '../designer-api.ts';
import type { GC } from '@mescius/spread-sheets';

/** `Sheet1!$A$2` (or `$A$2`) -> the cell's displayed text; anything else is returned as-is. */
export function refText(designer: Designer, ref: string): string {
  const raw = String(ref ?? '').trim();
  const match = /^(?:'([^']+)'|([^!]+))?!?\$?([A-Z]+)\$?(\d+)$/.exec(raw);
  if (!match) return raw;
  const sheetName = match[1] ?? match[2];
  const sheet = sheetName
    ? designer.getWorkbook().getSheetFromName(sheetName)
    : designer.getWorkbook().getActiveSheet();
  if (!sheet) return raw;
  let col = 0;
  for (const ch of match[3]) col = col * 26 + (ch.charCodeAt(0) - 64);
  const value = sheet.getValue(Number(match[4]) - 1, col - 1);
  return value === null || value === undefined || value === ''
    ? raw
    : String(value);
}

export const A1 = (row: number, col: number): string =>
  `$${String.fromCharCode(65 + col)}$${row + 1}`;

/** `$B$2:$E$2` / `Sheet1!$B$2:$E$2` -> { row, col, rowCount, colCount, sheet } or null. */
export function refBounds(ref: string): {
  sheet?: string;
  row: number;
  col: number;
  rowCount: number;
  colCount: number;
} | null {
  const match =
    /^(?:(?:'([^']+)'|([^!]+))!)?\$?([A-Z]+)\$?(\d+):\$?([A-Z]+)\$?(\d+)$/.exec(
      String(ref ?? '')
        .replace(/^=/, '')
        .trim(),
    );
  if (!match) return null;
  const column = (letters: string): number => {
    let value = 0;
    for (const ch of letters) value = value * 26 + (ch.charCodeAt(0) - 64);
    return value - 1;
  };
  const c1 = column(match[3]);
  const c2 = column(match[5]);
  const r1 = Number(match[4]) - 1;
  const r2 = Number(match[6]) - 1;
  return {
    sheet: match[1] ?? match[2],
    row: Math.min(r1, r2),
    col: Math.min(c1, c2),
    rowCount: Math.abs(r2 - r1) + 1,
    colCount: Math.abs(c2 - c1) + 1,
  };
}

export function sheetOf(
  designer: Designer,
  name?: string,
): GC.Spread.Sheets.Worksheet | null {
  return name
    ? (designer.getWorkbook().getSheetFromName(name) ??
        designer.getWorkbook().getActiveSheet())
    : designer.getWorkbook().getActiveSheet();
}

/** Texts of one row/column of a range (the lists the trial paints). */
export function readRangeTexts(designer: Designer, ref: string): string[] {
  const bounds = refBounds(ref);
  const sheet = bounds && sheetOf(designer, bounds.sheet);
  if (!bounds || !sheet) return [];
  const out: string[] = [];
  if (bounds.rowCount === 1)
    for (let c = bounds.col; c < bounds.col + bounds.colCount; c++)
      out.push(String(sheet.getValue(bounds.row, c) ?? ''));
  else
    for (let r = bounds.row; r < bounds.row + bounds.rowCount; r++)
      out.push(String(sheet.getValue(r, bounds.col) ?? ''));
  return out;
}
