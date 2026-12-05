import type { DesignerApi as Designer } from '../designer-api.ts';
import { recordView, type Worksheet } from '../core-internals.ts';

/** The trial's combo entries, in its order, with the public `CellStatesType` value. */
export const CELL_STATE_TYPES: { label: string; value: number }[] = [
  { label: 'hover', value: 1 },
  { label: 'invalid', value: 2 },
  { label: 'readonly', value: 4 },
  { label: 'edit', value: 8 },
  { label: 'active', value: 16 },
  { label: 'selected', value: 32 },
  { label: 'dirty', value: 64 },
  { label: 'invalid formula', value: 128 },
];

export const cellStateTypeLabel = (state: number): string =>
  CELL_STATE_TYPES.find((item) => item.value === Number(state))?.label ??
  String(state);

/** One row of the manager list (a working copy of `sheet.cellStates.all()`). */
export interface CellStateRow {
  row: number;
  col: number;
  rowCount: number;
  colCount: number;
  state: number;
  /** The state style in plain style-record keys (what the Format Cells dialog edits). */
  style: Record<string, unknown>;
}

const columnLetters = (col: number): string => {
  let letters = '';
  for (let index = col; ;) {
    letters = String.fromCharCode(65 + (index % 26)) + letters;
    index = Math.floor(index / 26) - 1;
    if (index < 0) return letters;
  }
};

/** The trial shows the range in A1 form without the sheet name (`B2`, `B2:E5`). */
export function rangeText(
  row: Pick<CellStateRow, 'row' | 'col' | 'rowCount' | 'colCount'>,
): string {
  const left = columnLetters(row.col),
    right = columnLetters(row.col + Math.max(1, row.colCount) - 1);
  const bottom = row.row + Math.max(1, row.rowCount);
  return row.rowCount <= 1 && row.colCount <= 1
    ? `${left}${row.row + 1}`
    : `${left}${row.row + 1}:${right}${bottom}`;
}

/** Parses the manager's `Range:` editor back into a range (sheet name and `$` allowed). */
export function parseCellStateRange(
  text: string,
): { row: number; col: number; rowCount: number; colCount: number } | null {
  const clean = String(text ?? '')
    .trim()
    .replace(/^[^!]*!/, '')
    .replace(/\$/g, '');
  const cell = (value: string): { row: number; col: number } | null => {
    const match = /^([A-Za-z]+)(\d+)$/.exec(value.trim());
    if (!match) return null;
    let col = 0;
    for (const letter of match[1].toUpperCase())
      col = col * 26 + (letter.charCodeAt(0) - 64);
    return { row: Number(match[2]) - 1, col: col - 1 };
  };
  const parts = clean.split(':');
  const from = cell(parts[0]);
  if (!from) return null;
  if (parts.length === 1)
    return { row: from.row, col: from.col, rowCount: 1, colCount: 1 };
  const to = cell(parts[1]);
  if (!to) return null;
  return {
    row: Math.min(from.row, to.row),
    col: Math.min(from.col, to.col),
    rowCount: Math.abs(to.row - from.row) + 1,
    colCount: Math.abs(to.col - from.col) + 1,
  };
}

/** The manager's working list, read from the sheet through the public `cellStates.all()`. */
export function cellStateRows(sheet: Worksheet): CellStateRow[] {
  // The core implements all() but the compatibility type does not declare it.
  const manager = recordView(sheet.cellStates) as {
    all?: () => {
      range: Pick<CellStateRow, 'row' | 'col' | 'rowCount' | 'colCount'>;
      style: Record<string, unknown>;
      state: number;
    }[];
  };
  return (manager.all?.() ?? []).map((entry) => ({
    row: entry.range.row,
    col: entry.range.col,
    rowCount: entry.range.rowCount,
    colCount: entry.range.colCount,
    state: entry.state,
    style: { ...entry.style },
  }));
}

/** Commits the working list: `clear` the viewport, then `add()` every row again. */
export function commitCellStates(
  designer: Designer,
  sheet: Worksheet,
  rows: CellStateRow[],
): void {
  const sheets = designer.gc.Spread.Sheets;
  const manager = sheet.cellStates;
  const viewport = sheets.SheetArea.viewport;
  manager.clear(
    new sheets.Range(0, 0, sheet.getRowCount(), sheet.getColumnCount()),
    viewport,
  );
  for (const row of rows) {
    const style = new sheets.Style();
    Object.assign(style, row.style);
    manager.add(
      new sheets.Range(row.row, row.col, row.rowCount, row.colCount),
      row.state,
      style,
      viewport,
    );
  }
  designer.invalidate();
}
