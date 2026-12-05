import type { DesignerApi as Designer } from '../../designer-api.ts';
import type { Worksheet } from '../../core-internals.ts';
import { activeSheet, activeRanges } from './selection.ts';

const columnName = (index: number): string => {
  let out = '';
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26))
    out = String.fromCharCode(65 + ((n - 1) % 26)) + out;
  return out;
};

export interface A1Range {
  row: number;
  col: number;
  rowCount: number;
  colCount: number;
}

/** Parses `$B$2` or `B2:E5` (optionally sheet-qualified); throws like the trial's validation. */
export function parseA1(reference: string): A1Range {
  const cleaned = reference.trim().replace(/\'/g, '');
  const match =
    /^(?:([^!]+)!)?\$?([A-Z]+)\$?(\d+)(?::\$?([A-Z]+)\$?(\d+))?$/i.exec(
      cleaned,
    );
  if (!match) throw new Error('Invalid cell reference');
  const col = (letters: string): number =>
    [...letters.toUpperCase()].reduce(
      (n, c) => n * 26 + c.charCodeAt(0) - 64,
      0,
    ) - 1;
  const c1 = col(match[2]),
    r1 = Number(match[3]) - 1;
  const c2 = match[4] ? col(match[4]) : c1,
    r2 = match[5] ? Number(match[5]) - 1 : r1;
  return {
    row: Math.min(r1, r2),
    col: Math.min(c1, c2),
    rowCount: Math.abs(r2 - r1) + 1,
    colCount: Math.abs(c2 - c1) + 1,
  };
}

export function toA1(range: A1Range, absolute = false): string {
  const dollar = absolute ? '$' : '';
  const a = `${dollar}${columnName(range.col)}${dollar}${range.row + 1}`;
  if (range.rowCount === 1 && range.colCount === 1) return a;
  const b = `${dollar}${columnName(range.col + range.colCount - 1)}${dollar}${range.row + range.rowCount}`;
  return `${a}:${b}`;
}

export function selectionRange(d: Designer): A1Range {
  const sheet = activeSheet(d);
  const range = activeRanges(sheet)[0];
  const row = Math.max(0, range.row),
    col = Math.max(0, range.col);
  return {
    row,
    col,
    rowCount: range.rowCount < 0 ? 1 : Math.max(1, range.rowCount),
    colCount: range.colCount < 0 ? 1 : Math.max(1, range.colCount),
  };
}

/** Pixel bounds of a cell range (view-independent, zoom 1). */
export function rangeToPixels(
  sheet: Worksheet,
  range: A1Range,
): { x: number; y: number; width: number; height: number } {
  let x = 0,
    y = 0;
  // Viewport band (the core default): an explicit area here would read the header strips instead
  // (TASK 77: `1` is `colHeader` in the core's SheetArea enum — `getRowHeight(r, 1)` answered the
  // constant header height instead of the sheet's own rows).
  for (let c = 0; c < range.col; c++) x += sheet.getColumnWidth(c) ?? 75;
  for (let r = 0; r < range.row; r++) y += sheet.getRowHeight(r) ?? 22;
  let width = 0,
    height = 0;
  for (let c = range.col; c < range.col + range.colCount; c++)
    width += sheet.getColumnWidth(c) ?? 75;
  for (let r = range.row; r < range.row + range.rowCount; r++)
    height += sheet.getRowHeight(r) ?? 22;
  return { x, y, width, height };
}
