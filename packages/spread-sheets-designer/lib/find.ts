import type {
  DesignerApi as Designer,
  FindSearchOptions as SearchOptions,
  FindSearchResult as SearchResult,
} from './designer-api.ts';
import { TemplateNames } from './names-generated.ts';
import type { Workbook, Worksheet } from './core-internals.ts';
import { msg } from './find/messages.ts';
import { inSelection } from './find/selection-scope.ts';
import { targetText, writeTarget } from './find/search-target.ts';
import { collectResults } from './find/collect-results.ts';
import { findAll } from './find/find-all.ts';
import { replaceNext, replaceAll } from './find/replace.ts';

export class FindReplaceController {
  private lastIndex = 0;
  constructor(private designer: Designer) {}

  open(mode: 'find' | 'replace', searchText?: string): void {
    const data: SearchOptions & Record<string, unknown> = {
      // TASK 68: the trial's defaults, measured from the running dialog.
      searchText: searchText ?? '',
      replaceText: '',
      within: 'sheet',
      searchOrder: 'rows',
      lookIn: 'formulas',
      matchCase: false,
      matchExactly: false,
      useWildcards: false,
      ignoreHidden: true,
      results: [],
      resultsLabel: '',
      resultsShown: false,
      optionsOpen: false,
      initialTab: mode,
      activeTab: mode,
    };
    const templateName =
      TemplateNames.FindDialogTemplate ?? 'findDialogTemplate';
    // TASK 156 item 7 (`.probe/t157/sweepH.mjs`, both sides): opening the dialog starts a NEW
    // search session — the trial's first `Find Next` after reopening begins again from the top of
    // the sheet (case run ended on A3; reopen + `North` landed A1 then A2, not the successor of A3).
    this.lastIndex = 0;
    this.designer.showDialog(templateName, data, () => {
      /* keep the workbook selection */
    });
    if (this.designer.dialog) this.designer.dialog.initialTab = mode;
    this.designer.invalidate();
  }

  private inSelection(
    sheet: {
      getSelections?():
        | { row: number; col: number; rowCount: number; colCount: number }[]
        | null;
      getActiveRowIndex(): number;
      getActiveColumnIndex(): number;
    },
    row: number,
    col: number,
  ): boolean {
    return inSelection(sheet, row, col);
  }

  /** The searchable string of one cell for the dialog's `Look in:` target (TASK 146). */
  private targetText(
    data: SearchOptions,
    sheet: Worksheet,
    row: number,
    col: number,
  ): string | null {
    return targetText(data, sheet, row, col);
  }

  /** Write a replaced match back to the target the `Look in:` mode searched (TASK 146). */
  private writeTarget(
    data: SearchOptions,
    sheet: Worksheet,
    row: number,
    col: number,
    re: RegExp,
    next: string,
    replacement: string,
  ): void {
    writeTarget(data, sheet, row, col, re, next, replacement);
  }

  private collected(
    data: SearchOptions,
    scopeSelection = false,
  ): SearchResult[] {
    return collectResults(
      this.designer,
      data,
      scopeSelection,
      this.inSelection.bind(this),
      this.targetText.bind(this),
    );
  }

  findNext(data: SearchOptions): boolean {
    const results = this.collected(data);
    data.results = results;
    if (!results.length) {
      /* TASK 160 (live trial probe, both sides): empty input on `Find Next` DOES answer the
       * cannot-find box, and every trial cannot-find box carries the WARNING icon (yellow
       * triangle — DOM class `alert-icon icon-warning`), not the info circle. */
      data.resultsLabel = msg(
        this.designer,
        'cannotFind',
        'Spread cannot find the data you are searching for.',
      );
      this.designer.showMessageBox(data.resultsLabel, 'SpreadJS Designer', 2);
      return false;
    }
    const wb: Workbook = this.designer.getWorkbook();
    const active = wb.getActiveSheet();
    const activeRow = active.getActiveRowIndex(),
      activeCol = active.getActiveColumnIndex();
    let index = this.lastIndex++ % results.length;
    const current = results.findIndex(
      (result) =>
        result.sheetIndex === wb.getActiveSheetIndex() &&
        result.row === activeRow &&
        result.col === activeCol,
    );
    if (current >= 0) index = (current + 1) % results.length;
    const match = results[index]!;
    wb.setActiveSheetIndex(match.sheetIndex);
    wb.getSheet(match.sheetIndex)?.setSelection(match.row, match.col, 1, 1);
    data.resultsLabel = `${match.sheet}!${match.cell}`;
    this.designer.invalidate();
    return true;
  }

  findAll(data: SearchOptions): SearchResult[] {
    return findAll(this.designer, data, this.collected.bind(this));
  }

  replaceNext(data: SearchOptions): boolean {
    return replaceNext(
      this.designer,
      data,
      this.targetText.bind(this),
      this.writeTarget.bind(this),
    );
  }

  replaceAll(data: SearchOptions): number {
    return replaceAll(
      this.designer,
      data,
      this.collected.bind(this),
      this.targetText.bind(this),
      this.writeTarget.bind(this),
    );
  }
}
