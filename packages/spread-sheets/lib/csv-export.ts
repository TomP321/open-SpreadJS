import type { Worksheet } from './worksheet.ts';
import {
  DEFAULT_ROW_DELIMITER,
  DEFAULT_COLUMN_DELIMITER,
} from './csv-delimiters.ts';

/** `A`, `B`, ... for a column index (the labels the trial writes into the header line). */
function columnLabel(index: number): string {
  let label = '';
  for (let value = index; ; value = Math.floor(value / 26) - 1) {
    label = String.fromCharCode(65 + (value % 26)) + label;
    if (value < 26) break;
  }
  return label;
}

function quote(text: string): string {
  return `"${text.replace(/"/g, '""')}"`;
}

/** The trial's range validation: sizes are `-1..count - start`. */
function bound(
  name: 'rowCount' | 'columnCount',
  value: number,
  limit: number,
): number {
  if (value < -1 || value > limit)
    throw new RangeError(
      `Invalid ${name}: ${value} (must be between -1 and ${limit}).`,
    );
  return value;
}

/** The trial's cell text for CSV export — the culture-localized display text
 *  (booleans `VERO`/`FALSO` under the active `it` language package, `.probe/t128-probe2.json`). */
function cellText(sheet: Worksheet, row: number, col: number): string {
  if (
    row < 0 ||
    col < 0 ||
    row >= sheet.getRowCount() ||
    col >= sheet.getColumnCount()
  )
    return '';
  const text = sheet.getText(row, col);
  if (typeof text === 'string') return text;
  return text === undefined || text === null ? '' : String(text);
}

export function getCsv(
  sheet: Worksheet,
  row: number,
  column: number,
  rowCount: number,
  columnCount: number,
  rowDelimiter = DEFAULT_ROW_DELIMITER,
  columnDelimiter = DEFAULT_COLUMN_DELIMITER,
): string {
  const startRow = row < 0 ? 0 : row;
  const startColumn = column < 0 ? 0 : column;
  const rows = bound('rowCount', rowCount, sheet.getRowCount() - startRow);
  const columns = bound(
    'columnCount',
    columnCount,
    sheet.getColumnCount() - startColumn,
  );
  const wholeSheet = rows < 0 && columns < 0 && row < 0 && column < 0;
  // Header labels only exist for a sheet that belongs to a workbook: a detached
  // `new Worksheet(...)` writes the same window without any label line or label
  // column (trial-verified, see .probe/report-item3m.json `csv-rules`).
  const labelled = !!sheet.parent;
  const endRow = rows < 0 ? sheet.getRowCount() - 1 : startRow + rows - 1;
  const endColumn =
    columns < 0 ? sheet.getColumnCount() - 1 : startColumn + columns - 1;
  const lines: string[] = [];
  if (row < 0 && !wholeSheet && labelled) {
    const header: string[] = column < 0 ? [''] : [];
    for (let c = startColumn; c <= endColumn; c++)
      header.push(quote(columnLabel(c)));
    lines.push(header.join(columnDelimiter));
  }
  for (let r = startRow; r <= endRow && r < sheet.getRowCount(); r++) {
    const cells: string[] = [];
    if (column < 0 && !wholeSheet && labelled) cells.push(quote(String(r + 1)));
    for (let c = startColumn; c <= endColumn && c < sheet.getColumnCount(); c++)
      cells.push(quote(cellText(sheet, r, c)));
    lines.push(cells.join(columnDelimiter));
  }
  return lines.map((line) => line + rowDelimiter).join('');
}
