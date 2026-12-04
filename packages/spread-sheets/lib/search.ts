/**
 * `Workbook.search` and `Worksheet.search`.
 *
 * The records (`SearchCondition`, `SearchResult`), their field order and
 * defaults, and the scan rules below are what the official 19.2.5 trial answers
 * for the same public calls (task 38 item 5; probe `.probe/api-sweep-probe.mjs`,
 * reports `.probe/report-item5*.json`):
 *
 * - `rowStart` and `columnStart` are the cell the scan starts at (inclusive,
 *   `-1` means the beginning of the sheet). `rowEnd` and `columnEnd` are read
 *   but never limit the scan: a value below the start only hides the matches
 *   that sit before it (probe items `search-7`, `search-8`).
 * - `searchOrder` 1 scans the same window backwards.
 * - `searchTarget` is a bit set: 1 cell text, 4 cell tag, 8 cell formula, 16
 *   comment, 32 threaded comment. Bit 2 searches nothing. The answer carries the
 *   union of the targets that matched at the found cell, and `foundString`
 *   comes from the highest of them.
 * - The formula target reads the formula with its leading `=` and, for a cell
 *   without a formula, the text the cell displays.
 * - The scan needs `findBeginRow`/`findBeginColumn` on the condition; a foreign
 *   object without them finds nothing, and a missing condition answers
 *   `undefined` entirely.
 * - A sheet-level search reports `foundSheetIndex` -1; only `Workbook.search`
 *   names the sheet it found, and its `startSheetIndex`/`endSheetIndex` window
 *   must fit the workbook.
 */
export { SearchCondition, SearchResult } from './search/records.ts';
export { searchSheet, searchWorkbook } from './search/scan.ts';
