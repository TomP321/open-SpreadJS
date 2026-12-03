/**
 * `Worksheet.getCsv` / `Worksheet.setCsv`, following the values the official
 * 19.2.5 trial produces (probe `.probe/report-item3*.json`):
 *
 * - every emitted cell is wrapped in double quotes and internal quotes are
 *   doubled; the cell text is the *formatted* text (`TRUE` for booleans,
 *   `1/2/2020` for a default-formatted date, `50.00%` for a `0.00%` cell),
 *   empty and missing cells become an empty quoted field;
 * - a negative `row` starts at the first row and adds the column-header line
 *   (labels `A`, `B`, ...), a negative `column` starts at the first column and
 *   prepends the row-header label (`1`, `2`, ...) to every data line; the
 *   header line carries an empty *unquoted* corner field when both are
 *   negative. Those labels only exist for a sheet inside a workbook - a
 *   detached sheet writes the same window without them. When both sizes are
 *   `-1` (the whole sheet) no labels are written at all;
 * - a negative size means "up to the end of that axis"; a size outside
 *   `[-1, count - start]` throws like the trial
 *   (`Invalid rowCount: 205 (must be between -1 and 200).`);
 * - `rowCount` 0 emits an empty quoted field, `columnCount` 0 emits one empty
 *   line per row (plus the label when the sheet has a workbook);
 * - the delimiters default to `\r\n` and a tab;
 * - on import the text is parsed as CSV: quoted fields keep the row delimiter they
 *   contain (their outer quotes are dropped, `""` becomes `"`), but a *column*
 *   delimiter inside a quoted field is consumed (the v19 reader eats its first
 *   character and keeps the rest — trial-probed with `;` and with the multi-char
 *   delimiter `cd`: `"x;y;z"` → `xyz`, `"abXcdYef"` → `abXdYef`, `.probe/t128-probe3.json`);
 *   a leading BOM in the text is dropped, and with the default `\r\n` row delimiter
 *   a lone `\n` also ends a line (trial-probed, `.probe/t128-probe4.json`);
 *   an empty field becomes `null`, and every field is converted with the format engine
 *   (`true`/`FALSE` booleans, `2020-01-02` and culture-ordered dates like it-IT
 *   `25/11/2026`, `-15%` and `1e3` numbers; `0x10`, `null`, `NaN` and `1e999` stay text).
 *   Numeric fields that use the culture's group separator or a percent/exponent shape
 *   carry the number format the trial gives the cell: `1.234` → `#,##0` displays
 *   `1.234`, `12.345,678` → `#,##0.00` displays `12.345,68`, `-15%` → `0%`,
 *   `12,50%`/`1,5%`/`2,3456%` → `0.00%` (`12,50%`, `1,50%`, `2,35%`), `1e3` → `0.00E+00`
 *   (`.probe/t128-probe4.json`); plain decimals without group separators (`123,4`)
 *   stay `General`.
 */
import { GC } from './generated/enums.ts';
import { CultureInfo, CultureManager } from './culture.ts';
import { GeneralFormatter } from './formatter.ts';
import type { Worksheet } from './worksheet.ts';

const SheetArea = GC.Spread.Sheets.SheetArea;

const DEFAULT_ROW_DELIMITER = '\r\n';
const DEFAULT_COLUMN_DELIMITER = '\t';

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
function bound(name: 'rowCount' | 'columnCount', value: number, limit: number): number {
  if (value < -1 || value > limit) throw new RangeError(`Invalid ${name}: ${value} (must be between -1 and ${limit}).`);
  return value;
}

/** The trial's cell text for CSV export — the culture-localized display text
 *  (booleans `VERO`/`FALSO` under the active `it` language package, `.probe/t128-probe2.json`). */
function cellText(sheet: Worksheet, row: number, col: number): string {
  if (row < 0 || col < 0 || row >= sheet.getRowCount() || col >= sheet.getColumnCount()) return '';
  const text = sheet.getText(row, col);
  return typeof text === 'string' ? text : text === undefined || text === null ? '' : String(text);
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
  const columns = bound('columnCount', columnCount, sheet.getColumnCount() - startColumn);
  const wholeSheet = rows < 0 && columns < 0 && row < 0 && column < 0;
  // Header labels only exist for a sheet that belongs to a workbook: a detached
  // `new Worksheet(...)` writes the same window without any label line or label
  // column (trial-verified, see .probe/report-item3m.json `csv-rules`).
  const labelled = !!sheet.parent;
  const endRow = rows < 0 ? sheet.getRowCount() - 1 : startRow + rows - 1;
  const endColumn = columns < 0 ? sheet.getColumnCount() - 1 : startColumn + columns - 1;
  const lines: string[] = [];
  if (row < 0 && !wholeSheet && labelled) {
    const header: string[] = column < 0 ? [''] : [];
    for (let c = startColumn; c <= endColumn; c++) header.push(quote(columnLabel(c)));
    lines.push(header.join(columnDelimiter));
  }
  for (let r = startRow; r <= endRow && r < sheet.getRowCount(); r++) {
    const cells: string[] = [];
    if (column < 0 && !wholeSheet && labelled) cells.push(quote(String(r + 1)));
    for (let c = startColumn; c <= endColumn && c < sheet.getColumnCount(); c++) cells.push(quote(cellText(sheet, r, c)));
    lines.push(cells.join(columnDelimiter));
  }
  return lines.map((line) => line + rowDelimiter).join('');
}

/**
 * Splits CSV text into rows of processed fields: outer quotes are dropped, `""`
 * becomes `"` and quoted sections protect the row delimiter they contain — but a
 * non-comma column delimiter inside a quoted field is consumed (the v19 reader eats
 * its first character and keeps the rest of a multi-character delimiter). After a
 * closing quote the remaining characters continue the same field (trial
 * `.probe/t128-probe8.json`: `"a,b";y` → `a,b;y`).
 */
function parseRows(text: string, rowDelimiter: string, columnDelimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [],
    field = '',
    quotedPart = '',
    inQuoted = false,
    atFieldStart = true,
    index = 0;
  const endField = () => {
    field += quotedPart;
    quotedPart = '';
    inQuoted = false;
    row.push(field);
    field = '';
    atFieldStart = true;
  };
  const endRow = () => {
    endField();
    rows.push(row);
    row = [];
  };
  while (index < text.length) {
    const character = text[index];
    if (inQuoted) {
      if (character === '"') {
        if (text[index + 1] === '"') {
          quotedPart += '"';
          index += 2;
          continue;
        }
        inQuoted = false;
        field += quotedPart;
        quotedPart = '';
        index++;
        continue;
      }
      // TASK 128 (trial `.probe/t128-probe8.json`): a non-comma column delimiter inside a
      // quoted field is consumed — the first delimiter character is eaten and the rest of a
      // multi-character delimiter is kept (`"x;y;z"` → `xyz`, `"a||b"` → `a|b`). With the
      // CSV-canonical `,` the trial uses the standard fully-quoted path (`"a,b"` → `a,b`).
      if (columnDelimiter !== ',' && text.startsWith(columnDelimiter, index)) {
        quotedPart += columnDelimiter.slice(1);
        index += columnDelimiter.length;
        continue;
      }
      quotedPart += character;
      index++;
      continue;
    }
    if (character === '"' && atFieldStart) {
      inQuoted = true;
      atFieldStart = false;
      index++;
      continue;
    }
    if (text.startsWith(rowDelimiter, index)) {
      index += rowDelimiter.length;
      endRow();
      continue;
    }
    // TASK 128 (trial `.probe/t128-probe4.json`): with the default CRLF row delimiter a
    // lone LF also ends the line, like the trial reads LF-written files.
    if (rowDelimiter === DEFAULT_ROW_DELIMITER && character === '\n') {
      index++;
      endRow();
      continue;
    }
    if (text.startsWith(columnDelimiter, index)) {
      index += columnDelimiter.length;
      endField();
      continue;
    }
    // After a closing quote plain characters continue the same field (trial
    // `.probe/t128-probe3.json`: `"abXcdYef";z` → `abXdYef;z`); a quote that did not open
    // the field at its start stays a literal.
    field += character;
    atFieldStart = false;
    index++;
  }
  if (inQuoted) {
    // TASK 128 (trial `.probe/t128-probe11.json`): a quote opened at a LINE start and never
    // closed swallows the rest of the input (quoted row delimiters kept, column delimiters
    // stripped, trailing row delimiters trimmed: `"abc\r\nd;e` → `abc\r\nde`, `"abc\r\n` →
    // `abc`); a quote opened at a non-first field discards the unterminated field and the
    // rest of the line (`x;"abc` writes only `x`).
    if (row.length === 0 && field === '') {
      let content = quotedPart;
      while (content.endsWith(rowDelimiter)) content = content.slice(0, -rowDelimiter.length);
      if (rowDelimiter === DEFAULT_ROW_DELIMITER) {
        while (content.endsWith('\n')) content = content.slice(0, -1);
        while (content.endsWith('\r')) content = content.slice(0, -1);
      }
      field = content;
    }
    quotedPart = '';
  } else {
    field += quotedPart;
    quotedPart = '';
  }
  if (field !== '' || row.length || !atFieldStart) endRow();
  return rows;
}

/** The culture separators the CSV reader interprets field text with (trial: it-IT `3,14` → 3.14). */
function csvCulture(): CultureInfo {
  return CultureManager.getCultureInfo(CultureManager.culture()) ?? CultureManager.getCultureInfo('en-us');
}

/** Digits directly after the culture's decimal separator in a numeric field text. */
function hasFractionDigits(text: string, decimal: string): boolean {
  const at = text.lastIndexOf(decimal);
  return at >= 0 && new RegExp(`^\\d+$`).test(text.slice(at + decimal.length).replace(/\s+$/, ''));
}

/**
 * The value the trial stores for one CSV field, using the format engine. Numeric
 * fields that carry the culture's group separator, a percent sign or an exponent get
 * the number format the trial gives the cell (`.probe/t128-probe4.json`: `-15%` → `0%`,
 * `12,50%` → `0.00%` → `12,50%`, `1.234` → `#,##0`, `12.345,678` → `#,##0.00` →
 * `12.345,68`, `1e3` → `0.00E+00`); plain decimals (`123,4`) stay `General`.
 */
export function parseCsvField(text: string): { value: unknown; format?: string } {
  const value = new GeneralFormatter('General').parse(text);
  if (typeof value !== 'number' || !Number.isFinite(value)) return { value };
  const trimmed = text.trim();
  const { numberGroupSeparator: group = ',', numberDecimalSeparator: decimal = '.' } = csvCulture().NumberFormat;
  const percent = /%$/.test(trimmed);
  const core = percent ? trimmed.slice(0, -1).trim() : trimmed;
  const grouped = Boolean(group) && core.includes(group);
  const fraction = hasFractionDigits(core, decimal);
  // Trial (`1.234%` → value 12.34 text `1234%`, `.probe/t128-probe7.json`): percent cells never
  // group; the format only tracks the fraction digits (none → `0%`, any → `0.00%`).
  if (percent) return { value, format: fraction ? '0.00%' : '0%' };
  if (/^[+-]?(\d+\.?\d*|\.\d+)[eE][+-]?\d+$/.test(core)) return { value, format: '0.00E+00' };
  if (grouped) return { value, format: fraction ? '#,##0.00' : '#,##0' };
  return { value };
}

export function setCsv(
  sheet: Worksheet,
  row: number,
  column: number,
  text: string,
  rowDelimiter = DEFAULT_ROW_DELIMITER,
  columnDelimiter = DEFAULT_COLUMN_DELIMITER,
): void {
  // TASK 128 (trial `.probe/t128-probe4.json`): a BOM at the start of the text is dropped.
  const source = String(text ?? '').replace(/^\uFEFF/, '');
  if (!source) return;
  const rows = parseRows(source, rowDelimiter, columnDelimiter);
  sheet.suspendPaint();
  sheet.suspendCalcService();
  try {
    rows.forEach((fields, lineIndex) => {
      fields.forEach((field, fieldIndex) => {
        const { value, format } = parseCsvField(field);
        sheet.setValue(row + lineIndex, column + fieldIndex, value, SheetArea.viewport);
        if (format) sheet.setFormatter(row + lineIndex, column + fieldIndex, format);
      });
    });
  } finally {
    sheet.resumeCalcService();
    sheet.resumePaint();
  }
}
