import { columnIndexOf, MAX_COLUMNS, MAX_ROWS } from './reference-parser.ts';
import type { Bounds } from '../data-engine.ts';
import type { DesignerApi as Designer } from '../designer-api.ts';
import type { Worksheet } from '../core-internals.ts';

type RefPiece =
  | { kind: 'cell'; row: number; col: number }
  | { kind: 'col'; col: number }
  | { kind: 'row'; row: number };

function refPiece(text: string): RefPiece | null {
  const cell = /^\$?([A-Za-z]{1,3})\$?(\d{1,7})$/.exec(text);
  if (cell) {
    const col = columnIndexOf(cell[1]!),
      row = Number(cell[2]) - 1;
    return col < MAX_COLUMNS && row >= 0 && row < MAX_ROWS
      ? { kind: 'cell', row, col }
      : null;
  }
  const col = /^\$?([A-Za-z]{1,3})$/.exec(text);
  if (col) {
    const index = columnIndexOf(col[1]!);
    return index < MAX_COLUMNS ? { kind: 'col', col: index } : null;
  }
  const row = /^\$?(\d{1,7})$/.exec(text);
  if (row) {
    const index = Number(row[1]) - 1;
    return index >= 0 && index < MAX_ROWS ? { kind: 'row', row: index } : null;
  }
  return null;
}

/** One `A1`, `A1:B2`, `B:C` or `2:3` piece pair as a selection range (bands use -1 like the core). */
function pieceRange(first: RefPiece, second?: RefPiece): Bounds | null {
  if (!second)
    return first.kind === 'cell'
      ? { row: first.row, col: first.col, rowCount: 1, colCount: 1 }
      : null;
  if (first.kind === 'cell' && second.kind === 'cell') {
    const row = Math.min(first.row, second.row),
      col = Math.min(first.col, second.col);
    const rowCount = Math.abs(first.row - second.row) + 1,
      colCount = Math.abs(first.col - second.col) + 1;
    // trial: a rectangle spanning every column is a ROW band, one spanning every row a COLUMN band
    const allCols = col === 0 && colCount === MAX_COLUMNS,
      allRows = row === 0 && rowCount === MAX_ROWS;
    if (allCols && allRows)
      return { row: -1, col: -1, rowCount: -1, colCount: -1 };
    if (allCols) return { row, col: -1, rowCount, colCount: -1 };
    if (allRows) return { row: -1, col, rowCount: -1, colCount };
    return { row, col, rowCount, colCount };
  }
  if (first.kind === 'col' && second.kind === 'col') {
    const col = Math.min(first.col, second.col),
      colCount = Math.abs(first.col - second.col) + 1;
    return col === 0 && colCount === MAX_COLUMNS
      ? { row: -1, col: -1, rowCount: -1, colCount: -1 }
      : { row: -1, col, rowCount: -1, colCount };
  }
  if (first.kind === 'row' && second.kind === 'row') {
    const row = Math.min(first.row, second.row),
      rowCount = Math.abs(first.row - second.row) + 1;
    return row === 0 && rowCount === MAX_ROWS
      ? { row: -1, col: -1, rowCount: -1, colCount: -1 }
      : { row, col: -1, rowCount, colCount: -1 };
  }
  return null;
}

/**
 * TASK 159 (live name-box battery `.probe/f159/nb8.json`/`nb7.json`): what the 19.2.5 trial's Name Box accepts
 * besides defined names — cell ranges, whole rows `2:3`, whole columns `B:C` (reversed and `$` forms too), several
 * ranges separated by `,` (a space after the comma is fine; leading/trailing commas are not), a leading `X!`
 * sheet prefix on a single range, and a half-open `B2:` / `:B2` (taken as `B2`). Text with leading/trailing
 * blanks or a leading `=` is NOT a reference. More than two `:` pieces are read in pairs (`A1:B2:C3` selects
 * `A1:B2` and `C3`). Rows/columns beyond 1048576/XFD are no reference.
 */
export function parseNameBoxEntry(
  designer: Designer,
  text: string,
): { sheet: Worksheet; ranges: Bounds[] } | null {
  if (!text || text !== text.trim() || text.startsWith('=')) return null;
  const workbook = designer.getWorkbook();
  let sheet: Worksheet = workbook.getActiveSheet();
  let body = text;
  const prefix = /^(?:'((?:[^']|'')+)'|([A-Za-z_][A-Za-z0-9_.]*))!(.+)$/.exec(
    text,
  );
  if (prefix) {
    if (text.includes(',')) return null;
    const wanted = (
      prefix[1] !== undefined ? prefix[1].replace(/''/g, "'") : prefix[2]!
    ).toLowerCase();
    let found: Worksheet | null = null;
    for (let index = 0; index < workbook.getSheetCount(); index++)
      if (workbook.getSheet(index).name().toLowerCase() === wanted)
        found = workbook.getSheet(index);
    if (!found) return null;
    sheet = found;
    body = prefix[3]!;
  }
  const ranges: Bounds[] = [];
  for (const part of body
    .split(',')
    .map((item) => (item.startsWith(' ') ? item.slice(1) : item))) {
    const pieces = part.split(':').filter((item) => item !== '');
    if (!pieces.length) return null;
    while (pieces.length) {
      const first = refPiece(pieces.shift()!);
      const secondText = pieces.length ? pieces.shift() : undefined;
      const second =
        secondText === undefined ? undefined : refPiece(secondText);
      if (!first || (secondText !== undefined && !second)) return null;
      const range = pieceRange(first, second ?? undefined);
      if (!range) return null;
      ranges.push(range);
    }
  }
  return ranges.length ? { sheet, ranges } : null;
}
