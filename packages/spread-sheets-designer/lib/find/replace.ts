import type {
  DesignerApi as Designer,
  FindSearchOptions as SearchOptions,
  FindSearchResult as SearchResult,
} from '../designer-api.ts';
import type { Workbook } from '../core-internals.ts';
import { msg } from './messages.ts';
import { regexFor } from './search-pattern.ts';
import type { targetText, writeTarget } from './search-target.ts';

export function replaceNext(
  designer: Designer,
  data: SearchOptions,
  readTarget: typeof targetText,
  writeMatch: typeof writeTarget,
): boolean {
  const wb: Workbook = designer.getWorkbook();
  const sheet = wb.getActiveSheet();
  let row = sheet.getActiveRowIndex(),
    col = sheet.getActiveColumnIndex();
  const text = String(data.searchText ?? '');
  const replacement = String(data.replaceText ?? '');
  if (!text) return false;
  const re = regexFor(text, data);
  const started = `${row}:${col}`;
  // TASK 149 (ex/replace replace-all/empty-with/wildcards, official): Replace searches the whole
  // sheet like Find Next does — the current selection is only the starting point.
  for (let guard = 0; guard < sheet.getRowCount() * 2; guard++) {
    const value = readTarget(data, sheet, row, col);
    if (value != null && re.test(String(value))) {
      const next = String(value).replace(re, replacement);
      writeMatch(data, sheet, row, col, re, next, replacement);
      designer.invalidate();
      return true;
    }
    col++;
    if (col >= sheet.getColumnCount()) {
      col = 0;
      row++;
    }
    if (row >= sheet.getRowCount()) row = 0;
    if (`${row}:${col}` === started) break;
  }
  // TASK 146 (find-go/replace): the trial's Replace reports "not found" with the same box as Find.
  designer.showMessageBox(
    msg(
      designer,
      'cannotFind',
      'Spread cannot find the data you are searching for.',
    ),
    'SpreadJS Designer',
    2,
  );
  return false;
}

export function replaceAll(
  designer: Designer,
  data: SearchOptions,
  collected: (data: SearchOptions) => SearchResult[],
  readTarget: typeof targetText,
  writeMatch: typeof writeTarget,
): number {
  /* TASK 160 (live trial probe): with an EMPTY `Find what` the trial DISABLES the Replace
   * and Replace All buttons (see the template's disabledWhen) — the command path stays
   * silent too. Non-empty with 0 matches answers the cannot-find box; success answers
   * "All done, We made N replacements." — both with the WARNING icon. */
  if (!String(data.searchText ?? '').trim()) return 0;
  // TASK 149 (ex/replace-replace-all-ok etc., official): Replace All is not selection-scoped —
  // it scans the same scope as Find (active sheet or the whole workbook).
  const results = collected(data);
  const wb: Workbook = designer.getWorkbook();
  const replacement = String(data.replaceText ?? '');
  const re = regexFor(String(data.searchText ?? ''), data);
  let count = 0;
  for (const result of results) {
    const sheet = wb.getSheet(result.sheetIndex);
    if (!sheet) continue;
    // TASK 70 / TASK 146: same target semantics as `collected()` — a value cell matches
    // "Formulas" too, and the write goes back to the target the Look-in mode searched.
    const value = readTarget(data, sheet, result.row, result.col);
    if (value == null) continue;
    const next = String(value).replace(re, replacement);
    writeMatch(data, sheet, result.row, result.col, re, next, replacement);
    count++;
  }
  data.results = [];
  // TASK 146 (find-go/replace OK): the trial reports Replace All through a message box —
  // "All done, We made N replacements." on success, the cannot-find text when nothing matched —
  // and leaves the Find and Replace dialog open.
  designer.showMessageBox(
    count
      ? msg(
          designer,
          'replacementsMade',
          'All done, We made {0} replacements.',
          count,
        )
      : msg(
          designer,
          'cannotFind',
          'Spread cannot find the data you are searching for.',
        ),
    'SpreadJS Designer',
    2,
  );
  designer.invalidate();
  return count;
}
