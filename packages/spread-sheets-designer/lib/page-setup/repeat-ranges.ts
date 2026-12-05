/**
 * TASK 110 print-titles parsing rules, measured on the trial by typing into the Page Setup
 * dialog's "Rows to repeat at top:" / "Columns to repeat at left:" fields and reading
 * `printInfo().repeatRowStart()/…End()/repeatColumnStart()/…End()` after OK:
 *  - rows accept row ranges (`3:4`, `$3:$4`) and cell ranges (`A1:B4`, `A1` => `$1:$1`);
 *    columns accept column ranges (`C:D`, `$C:$D`) and cell ranges (`B2:C3` => `$B:$C`, `B$2`).
 *  - a SINGLE token (`C`, `3`) is rejected; unparseable input (`junk`, `junk:more`) is rejected.
 *  - reversed ranges are SORTED, not rejected: rows `4:2` stores [1,3] and reads back `$2:$4`,
 *    columns `D:C` stores [2,3] and reads back `$C:$D`.
 *  - out-of-sheet input is rejected: rows `1:1048577`, columns `A:XFE` (the sheet is
 *    1048576 x 16384, `$1:$1048576` / `$A:$XFD` being the last valid row / column).
 *  - the trial stores a core `Range` and derives the pair from it, so feeding the WRONG axis —
 *    a row range into the columns field or a column range into the rows field — reads back the
 *    core coordinates of the missing axis: whole rows have col=-1, colCount=-1, which yields
 *    exactly `[-1, -3]` (start = col, end = col + colCount - 1), mirrored for rows.
 *  - a range covering the WHOLE extent is normalised to that same "all" marker: rows
 *    `$1:$1048576` and `A1:XFD1048576` and columns `$A:$XFD` all store `[-1, -3]`, and the field
 *    reads the marker back as `$1:$1048576` (see `addressFrom`). A partial range is NOT:
 *    `$2:$1048576` stores [1, 1048575].
 */
export type RepeatRange = { start: number; end: number };
/** The trial's marker for "the whole sheet extent" in the repeat row/column pairs. */
const REPEAT_ALL_MARKER: RepeatRange = { start: -1, end: -3 };
/** Sheet bounds the trial enforces on the two fields (0-based inclusive). */
export const MAX_SHEET_ROW_INDEX = 1048575;
export const MAX_SHEET_COLUMN_INDEX = 16383;
function columnIndexOf(letters: string): number {
  let index = 0;
  for (const char of letters.toUpperCase())
    index = index * 26 + char.charCodeAt(0) - 64;
  return index - 1;
}
function cellToken(token: string): { row: number; col: number } | null {
  const match = /^\$?([A-Za-z]{1,3})(?:\$?(\d{1,7}))?$/.exec(
    String(token ?? '').trim(),
  );
  if (!match || !match[2]) return null; // a bare letters or bare number token is not a cell
  return { col: columnIndexOf(match[1]), row: Number(match[2]) - 1 };
}
/** Sort, bound-check and fold a full-extent pair into the trial's "all" marker. */
function finishRepeatRange(
  start: number,
  end: number,
  axis: 'row' | 'column',
): RepeatRange | null {
  if (start > end) [start, end] = [end, start];
  if (start < 0 || end < start) return null;
  const last = axis === 'row' ? MAX_SHEET_ROW_INDEX : MAX_SHEET_COLUMN_INDEX;
  if (end > last) return null;
  if (start === 0 && end === last) return { ...REPEAT_ALL_MARKER };
  return { start, end };
}
function parseRepeatAxis(
  text: string,
  axis: 'row' | 'column',
): RepeatRange | null {
  const clean = String(text ?? '')
    .trim()
    .replace(/^[^!]*!/, '');
  if (!clean) return null;
  const parts = clean.split(':');
  if (parts.length === 1) {
    const cell = cellToken(parts[0]);
    if (!cell) return null;
    const value = axis === 'row' ? cell.row : cell.col;
    return finishRepeatRange(value, value, axis);
  }
  if (parts.length !== 2) return null;
  const left = parts[0].trim(),
    right = parts[1].trim();
  const leftRow = /^\$?(\d+)$/.exec(left),
    rightRow = /^\$?(\d+)$/.exec(right);
  if (leftRow && rightRow) {
    if (axis !== 'row') return { ...REPEAT_ALL_MARKER }; // whole rows in the columns field
    return finishRepeatRange(
      Number(leftRow[1]) - 1,
      Number(rightRow[1]) - 1,
      'row',
    );
  }
  const leftCol = /^\$?([A-Za-z]{1,3})$/.exec(left),
    rightCol = /^\$?([A-Za-z]{1,3})$/.exec(right);
  if (leftCol && rightCol) {
    if (axis !== 'column') return { ...REPEAT_ALL_MARKER }; // whole columns in the rows field
    const columns = [columnIndexOf(leftCol[1]), columnIndexOf(rightCol[1])];
    if (columns.some((index) => index < 0 || index > MAX_SHEET_COLUMN_INDEX))
      return null;
    return finishRepeatRange(columns[0], columns[1], 'column');
  }
  const leftCell = cellToken(left),
    rightCell = cellToken(right);
  if (leftCell && rightCell) {
    const cells =
      axis === 'row'
        ? [leftCell.row, rightCell.row]
        : [leftCell.col, rightCell.col];
    const other =
      axis === 'row'
        ? [leftCell.col, rightCell.col]
        : [leftCell.row, rightCell.row];
    const lastAxis =
      axis === 'row' ? MAX_SHEET_ROW_INDEX : MAX_SHEET_COLUMN_INDEX;
    const lastOther =
      axis === 'row' ? MAX_SHEET_COLUMN_INDEX : MAX_SHEET_ROW_INDEX;
    if (cells.some((index) => index < 0 || index > lastAxis)) return null;
    if (other.some((index) => index < 0 || index > lastOther)) return null;
    return finishRepeatRange(cells[0], cells[1], axis);
  }
  return null;
}
/** Parse the dialog's "Rows to repeat at top" text (see the measured rules above). */
export function parseRowRange(text: string): RepeatRange | null {
  return parseRepeatAxis(text, 'row');
}
/** Parse the dialog's "Columns to repeat at left" text (see the measured rules above). */
export function parseColumnRange(text: string): RepeatRange | null {
  return parseRepeatAxis(text, 'column');
}
