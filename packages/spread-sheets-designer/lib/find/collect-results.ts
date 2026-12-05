import type {
  DesignerApi as Designer,
  FindSearchOptions as SearchOptions,
  FindSearchResult as SearchResult,
} from '../designer-api.ts';
import type { Workbook } from '../core-internals.ts';
import { regexFor, cellReference } from './search-pattern.ts';
import type { inSelection } from './selection-scope.ts';
import type { targetText } from './search-target.ts';

export function collectResults(
  designer: Designer,
  data: SearchOptions,
  scopeSelection: boolean,
  matchesSelection: typeof inSelection,
  readTarget: typeof targetText,
): SearchResult[] {
  const text = String(data.searchText ?? '');
  if (!text) return [];
  const wb: Workbook = designer.getWorkbook();
  const re = regexFor(text, data);
  const results: SearchResult[] = [];
  const indices =
    data.within === 'workbook'
      ? Array.from({ length: wb.getSheetCount() }, (_, index) => index)
      : [wb.getActiveSheetIndex()];
  for (const sheetIndex of indices) {
    const sheet = wb.getSheet(sheetIndex);
    if (!sheet) continue;
    const rows = sheet.getRowCount();
    const cols = sheet.getColumnCount();
    const order =
      data.searchOrder === 'columns'
        ? Array.from({ length: cols }, (_, col) =>
            Array.from(
              { length: rows },
              (_, row): readonly [number, number] => [row, col],
            ),
          ).flat()
        : Array.from({ length: rows }, (_, row) =>
            Array.from(
              { length: cols },
              (_, col): readonly [number, number] => [row, col],
            ),
          ).flat();
    for (const [row, col] of order) {
      if (
        data.ignoreHidden &&
        !(sheet.getRowVisible?.(row) && sheet.getColumnVisible?.(col))
      )
        continue;
      if (scopeSelection && !matchesSelection(sheet, row, col)) continue;
      // TASK 70 (measured on the trial): "Look in: Formulas" — the trial's default — matches
      // FORMULA TEXT and plain contents alike (a value cell's "formula" IS its value).
      // TASK 146 (find-go look-in dropdown): the trial also searches Comments and Threaded
      // Comments (Cell Tags storage is not modeled by our core, so that target finds nothing).
      const value = readTarget(data, sheet, row, col);
      if (value == null || value === '') continue;
      if (re.test(String(value)))
        results.push({
          book: wb.name || 'Book1',
          sheet: sheet.name(),
          cell: cellReference(row, col),
          value: String(value),
          row,
          col,
          sheetIndex,
        });
    }
  }
  return results;
}
