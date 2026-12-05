import type { Worksheet } from '../core-internals.ts';
import type { Bounds } from './types.ts';
import { columnName } from './addresses.ts';

export function notEmpty(sheet: Worksheet, row: number, col: number): boolean {
  const value = sheet.getValue(row, col);
  if (value === null || value === undefined) return false;
  if (typeof value === 'string' && value.trim() === '') return false;
  return true;
}

function rowHasContent(
  sheet: Worksheet,
  row: number,
  col: number,
  colCount: number,
): boolean {
  for (let c = col; c < col + colCount; c++)
    if (notEmpty(sheet, row, c)) return true;
  return false;
}

function colHasContent(
  sheet: Worksheet,
  col: number,
  row: number,
  rowCount: number,
): boolean {
  for (let r = row; r < row + rowCount; r++)
    if (notEmpty(sheet, r, col)) return true;
  return false;
}

/**
 * Expand a rectangle over adjacent non-empty cells (the trial's CurrentRegion).
 * A column/row counts as adjacent content when any cell of the neighbouring
 * line inside the current block extent is non-empty.
 */
export function currentRegion(sheet: Worksheet, bounds: Bounds): Bounds {
  let { row, col, rowCount, colCount } = bounds;
  if (rowCount < 0) rowCount = sheet.getRowCount() - row;
  if (colCount < 0) colCount = sheet.getColumnCount() - col;
  row = Math.max(0, row);
  col = Math.max(0, col);
  rowCount = Math.max(1, rowCount);
  colCount = Math.max(1, colCount);
  const maxRow = sheet.getRowCount(),
    maxCol = sheet.getColumnCount();
  let grew = true;
  while (grew) {
    grew = false;
    if (row > 0 && rowHasContent(sheet, row - 1, col, colCount)) {
      row--;
      rowCount++;
      grew = true;
      continue;
    }
    if (
      row + rowCount < maxRow &&
      rowHasContent(sheet, row + rowCount, col, colCount)
    ) {
      rowCount++;
      grew = true;
      continue;
    }
    if (col > 0 && colHasContent(sheet, col - 1, row, rowCount)) {
      col--;
      colCount++;
      grew = true;
      continue;
    }
    if (
      col + colCount < maxCol &&
      colHasContent(sheet, col + colCount, row, rowCount)
    ) {
      colCount++;
      grew = true;
      continue;
    }
  }
  return { row, col, rowCount, colCount };
}

/**
 * True when every cell of the line is a non-empty string (trial header rule).
 * The line is the first row by default; pass `byColumns` for the trial's
 * "Sort left to right" orientation, where the header line is the first column.
 */
export function lineLooksLikeHeader(
  sheet: Worksheet,
  row: number,
  col: number,
  count: number,
  byColumns = false,
): boolean {
  for (let i = 0; i < count; i++) {
    const value = byColumns
      ? sheet.getValue(row + i, col)
      : sheet.getValue(row, col + i);
    if (typeof value !== 'string' || value.trim() === '') return false;
  }
  return true;
}

/** Column labels: header text when headers are on, otherwise ColumnA... */
export function columnLabels(
  sheet: Worksheet,
  region: Bounds,
  hasHeaders: boolean,
  spacedColumnNames = false,
): string[] {
  return Array.from({ length: region.colCount }, (_, index) => {
    const name = hasHeaders
      ? String(sheet.getValue(region.row, region.col + index) ?? '').trim()
      : '';
    /* TASK 107 (measured side by side on the trial): the Remove Duplicates dialog names an
     * unnamed column "ColumnA" (no space), while the Sort dialog writes "Column A". */
    return (
      name ||
      `Column${spacedColumnNames ? ' ' : ''}${columnName(region.col + index)}`
    );
  });
}
