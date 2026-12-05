import type {
  DesignerApi as Designer,
  FindSearchOptions as SearchOptions,
  FindSearchResult as SearchResult,
} from '../designer-api.ts';
import type { Workbook } from '../core-internals.ts';
import { msg } from './messages.ts';

export function findAll(
  designer: Designer,
  data: SearchOptions,
  collected: (data: SearchOptions) => SearchResult[],
): SearchResult[] {
  const results = collected(data);
  data.results = results;
  if (!results.length) {
    /* TASK 160 (live trial probe): an EMPTY `Find what` + `Find All` is a no-op — no box,
     * the dialog stays open (unlike Find Next). With text and no matches the trial answers
     * the cannot-find box (warning icon). */
    if (String(data.searchText ?? '').trim()) {
      designer.showMessageBox(
        msg(
          designer,
          'cannotFind',
          'Spread cannot find the data you are searching for.',
        ),
        'SpreadJS Designer',
        2,
      );
      designer.invalidate();
    }
    return results;
  }
  const dialogData: SearchOptions & { resultsShown?: boolean } = data;
  dialogData.resultsShown = true;
  dialogData.resultsLabel = msg(
    designer,
    'cellsFound',
    '{0} cell(s) found',
    results.length,
  );
  /* TASK 149 (ex/find-findall-ok/cancel, official): the trial lands a 1x1 selection AND the active
   * cell on the first found cell (even when the dialog is cancelled afterwards — the move already
   * happened), in the match's sheet. */
  const first = results[0]!;
  const wb: Workbook = designer.getWorkbook();
  wb.setActiveSheetIndex(first.sheetIndex);
  const sheet = wb.getSheet(first.sheetIndex);
  if (sheet) {
    sheet.setActiveCell(first.row, first.col);
    sheet.setSelection(first.row, first.col, 1, 1);
  }
  designer.invalidate();
  return results;
}
