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
import type { Worksheet } from './worksheet.ts';
import {
  DEFAULT_ROW_DELIMITER,
  DEFAULT_COLUMN_DELIMITER,
} from './csv-delimiters.ts';
import { parseRows } from './csv-parse-rows.ts';
import { parseCsvField } from './csv-field.ts';

export { getCsv } from './csv-export.ts';
export { parseCsvField } from './csv-field.ts';

const SheetArea = GC.Spread.Sheets.SheetArea;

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
        sheet.setValue(
          row + lineIndex,
          column + fieldIndex,
          value,
          SheetArea.viewport,
        );
        if (format)
          sheet.setFormatter(row + lineIndex, column + fieldIndex, format);
      });
    });
  } finally {
    sheet.resumeCalcService();
    sheet.resumePaint();
  }
}
