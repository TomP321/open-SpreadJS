import type { DesignerApi as Designer, FindSearchOptions as SearchOptions, FindSearchResult as SearchResult } from './designer-api.ts';
import { TemplateNames } from './names-generated.ts';
import { resolveText } from './resolve.ts';

/** TASK 87: message texts go through the resource tree; `{0}` carries the count. */
function msg(designer: Designer, key: string, fallback: string, ...args: (string | number)[]): string {
  let text = resolveText(`\${res.findDialog.${key}}`, designer.resources) || fallback;
  args.forEach((value, index) => { text = text.split(`{${index}}`).join(String(value)); });
  return text;
}
import { internals } from './core-internals.ts';
import type { Workbook, Worksheet } from './core-internals.ts';

function regexFor(text: string, options: SearchOptions): RegExp {
  let pattern = options.useWildcards ? text.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') : text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (options.matchExactly) pattern = `^${pattern}$`;
  return new RegExp(pattern, options.matchCase ? '' : 'i');
}

function cellReference(row: number, col: number): string {
  let label = '';
  for (let n = col + 1; n > 0; n = Math.floor((n - 1) / 26)) label = String.fromCharCode(65 + ((n - 1) % 26)) + label;
  return `${label}${row + 1}`;
}

export class FindReplaceController {
  private lastIndex = 0;
  constructor(private designer: Designer) {}

  open(mode: 'find' | 'replace', searchText?: string): void {
    const data: SearchOptions & Record<string, unknown> = {
      // TASK 68: the trial's defaults, measured from the running dialog.
      searchText: searchText ?? '', replaceText: '', within: 'sheet', searchOrder: 'rows', lookIn: 'formulas',
      matchCase: false, matchExactly: false, useWildcards: false, ignoreHidden: true, results: [],
      resultsLabel: '', resultsShown: false, optionsOpen: false, initialTab: mode, activeTab: mode,
    };
    const templateName = TemplateNames.FindDialogTemplate ?? 'findDialogTemplate';
    // TASK 156 item 7 (`.probe/t157/sweepH.mjs`, both sides): opening the dialog starts a NEW
    // search session — the trial's first `Find Next` after reopening begins again from the top of
    // the sheet (case run ended on A3; reopen + `North` landed A1 then A2, not the successor of A3).
    this.lastIndex = 0;
    this.designer.showDialog(templateName, data, () => { /* keep the workbook selection */ });
    if (this.designer.dialog) this.designer.dialog.initialTab = mode;
    this.designer.invalidate();
  }

  private inSelection(sheet: { getSelections?(): { row: number; col: number; rowCount: number; colCount: number }[] | null; getActiveRowIndex(): number; getActiveColumnIndex(): number }, row: number, col: number): boolean {
    /* TASK 146 (find-go/replace OK): the trial's Replace actions search only inside the current
     * selection (searchWithinSelection), while Find scans the whole sheet/workbook. */
    const selections = ((sheet.getSelections?.() ?? []) as { row: number; col: number; rowCount: number; colCount: number }[]).filter((range) => range && range.rowCount > 0 && range.colCount > 0);
    if (!selections.length) return row === sheet.getActiveRowIndex() && col === sheet.getActiveColumnIndex();
    return selections.some((range) => row >= range.row && row < range.row + range.rowCount && col >= range.col && col < range.col + range.colCount);
  }

  /** The searchable string of one cell for the dialog's `Look in:` target (TASK 146). */
  private targetText(data: SearchOptions, sheet: Worksheet, row: number, col: number): string | null {
    switch (data.lookIn) {
      case 'values': return sheet.getText(row, col) ?? null;
      case 'comments': { const comment = sheet.comments?.get?.(row, col) as { text?(): string } | undefined; return comment ? String(comment.text?.() ?? '') : null; }
      case 'threadedComments': {
        const thread = sheet.threadedComments?.get?.(row, col) as { all?(): { message?: { value?: string; text?: string; href?: string }[] }[] } | undefined;
        if (!thread) return null;
        return (thread.all?.() ?? []).map((reply) => (reply.message ?? []).map((block) => String(block.value ?? block.text ?? block.href ?? '')).join('')).join('\n');
      }
      case 'cellTags': return null;
      default: return sheet.getFormula(row, col) ?? sheet.getText(row, col);
    }
  }

  /** Write a replaced match back to the target the `Look in:` mode searched (TASK 146). */
  private writeTarget(data: SearchOptions, sheet: Worksheet, row: number, col: number, re: RegExp, next: string, replacement: string): void {
    if (data.lookIn === 'comments') { const comment = sheet.comments?.get?.(row, col) as { text?(v: string): unknown } | undefined; comment?.text?.(next); return; }
    if (data.lookIn === 'threadedComments') {
      const thread = sheet.threadedComments?.get?.(row, col) as { all?(): { message?: { value?: string; text?: string }[] }[] } | undefined;
      for (const reply of thread?.all?.() ?? []) {
        for (const block of reply.message ?? []) {
          if (block.value != null) block.value = String(block.value).replace(re, replacement);
          else if (block.text != null) block.text = String(block.text).replace(re, replacement);
        }
      }
      return;
    }
    const formula = data.lookIn === 'formulas' ? sheet.getFormula?.(row, col) : null;
    if (formula != null && String(formula).startsWith('=')) { sheet.setFormula(row, col, next); return; }
    /* TASK 149 (ex/replace replace-empty-with-ok, official): replacing the whole value with an
     * EMPTY "Replace with" CLEARS the cell — the trial's JSON drops it entirely (getValue → null),
     * it does not store the empty string. */
    sheet.setValue(row, col, next === '' ? null : next);
    /* TASK 146 battery (replace/ok + replace/cancel, official probe): the trial's Replace writes the
     * cell's value like a UI edit commit — the cell record gains the auto-format marker style
     * `{"autoFormatter":{},"fontForColumnWidth":null,"name":null}` (an empty marker for plain text).
     * A CLEARED cell carries no such record (ex/replace-empty-with-ok: the JSON drops it entirely). */
    if (next !== '') (internals(sheet))._setStyleProperty(row, col, 'autoFormatter', {});
  }

  private collected(data: SearchOptions, scopeSelection = false): SearchResult[] {
    const text = String(data.searchText ?? '');
    if (!text) return [];
    const wb: Workbook = this.designer.getWorkbook();
    const re = regexFor(text, data);
    const results: SearchResult[] = [];
    const indices = data.within === 'workbook' ? Array.from({ length: wb.getSheetCount() }, (_, index) => index) : [wb.getActiveSheetIndex()];
    for (const sheetIndex of indices) {
      const sheet = wb.getSheet(sheetIndex);
      if (!sheet) continue;
      const rows = sheet.getRowCount();
      const cols = sheet.getColumnCount();
      const order = data.searchOrder === 'columns'
        ? Array.from({ length: cols }, (_, col) => Array.from({ length: rows }, (_, row) => [row, col] as const)).flat()
        : Array.from({ length: rows }, (_, row) => Array.from({ length: cols }, (_, col) => [row, col] as const)).flat();
      for (const [row, col] of order) {
        if (data.ignoreHidden && !(sheet.getRowVisible?.(row) && sheet.getColumnVisible?.(col))) continue;
        if (scopeSelection && !this.inSelection(sheet, row, col)) continue;
        // TASK 70 (measured on the trial): "Look in: Formulas" — the trial's default — matches
        // FORMULA TEXT and plain contents alike (a value cell's "formula" IS its value).
        // TASK 146 (find-go look-in dropdown): the trial also searches Comments and Threaded
        // Comments (Cell Tags storage is not modeled by our core, so that target finds nothing).
        const value = this.targetText(data, sheet, row, col);
        if (value == null || value === '') continue;
        if (re.test(String(value))) results.push({
          book: wb.name || 'Book1', sheet: sheet.name(), cell: cellReference(row, col), value: String(value),
          row, col, sheetIndex,
        });
      }
    }
    return results;
  }

  findNext(data: SearchOptions): boolean {
    const results = this.collected(data);
    data.results = results;
    if (!results.length) {
      /* TASK 160 (live trial probe, both sides): empty input on `Find Next` DOES answer the
       * cannot-find box, and every trial cannot-find box carries the WARNING icon (yellow
       * triangle — DOM class `alert-icon icon-warning`), not the info circle. */
      data.resultsLabel = msg(this.designer, 'cannotFind', 'Spread cannot find the data you are searching for.');
      this.designer.showMessageBox(data.resultsLabel, 'SpreadJS Designer', 2);
      return false;
    }
    const wb: Workbook = this.designer.getWorkbook();
    const active = wb.getActiveSheet();
    const activeRow = active.getActiveRowIndex(), activeCol = active.getActiveColumnIndex();
    let index = this.lastIndex++ % results.length;
    const current = results.findIndex((r) => r.sheetIndex === wb.getActiveSheetIndex() && r.row === activeRow && r.col === activeCol);
    if (current >= 0) index = (current + 1) % results.length;
    const match = results[index]!;
    wb.setActiveSheetIndex(match.sheetIndex);
    wb.getSheet(match.sheetIndex)?.setSelection(match.row, match.col, 1, 1);
    data.resultsLabel = `${match.sheet}!${match.cell}`;
    this.designer.invalidate();
    return true;
  }

  findAll(data: SearchOptions): SearchResult[] {
    const results = this.collected(data);
    data.results = results;
    if (!results.length) {
      /* TASK 160 (live trial probe): an EMPTY `Find what` + `Find All` is a no-op — no box,
       * the dialog stays open (unlike Find Next). With text and no matches the trial answers
       * the cannot-find box (warning icon). */
      if (String(data.searchText ?? '').trim()) {
        this.designer.showMessageBox(msg(this.designer, 'cannotFind', 'Spread cannot find the data you are searching for.'), 'SpreadJS Designer', 2);
        this.designer.invalidate();
      }
      return results;
    }
    (data as Record<string, unknown>).resultsShown = true;
    (data as Record<string, unknown>).resultsLabel = msg(this.designer, 'cellsFound', '{0} cell(s) found', results.length);
    /* TASK 149 (ex/find-findall-ok/cancel, official): the trial lands a 1x1 selection AND the active
     * cell on the first found cell (even when the dialog is cancelled afterwards — the move already
     * happened), in the match's sheet. */
    const first = results[0]!;
    const wb: Workbook = this.designer.getWorkbook();
    wb.setActiveSheetIndex(first.sheetIndex);
    const sheet = wb.getSheet(first.sheetIndex);
    if (sheet) {
      sheet.setActiveCell(first.row, first.col);
      sheet.setSelection(first.row, first.col, 1, 1);
    }
    this.designer.invalidate();
    return results;
  }

  replaceNext(data: SearchOptions): boolean {
    const wb: Workbook = this.designer.getWorkbook();
    const sheet = wb.getActiveSheet();
    let row = sheet.getActiveRowIndex(), col = sheet.getActiveColumnIndex();
    const text = String(data.searchText ?? '');
    const replacement = String(data.replaceText ?? '');
    if (!text) return false;
    const re = regexFor(text, data);
    const started = `${row}:${col}`;
    // TASK 149 (ex/replace replace-all/empty-with/wildcards, official): Replace searches the whole
    // sheet like Find Next does — the current selection is only the starting point.
    for (let guard = 0; guard < sheet.getRowCount() * 2; guard++) {
      const value = this.targetText(data, sheet, row, col);
      if (value != null && re.test(String(value))) {
        const next = String(value).replace(re, replacement);
        this.writeTarget(data, sheet, row, col, re, next, replacement);
        this.designer.invalidate();
        return true;
      }
      col++;
      if (col >= sheet.getColumnCount()) { col = 0; row++; }
      if (row >= sheet.getRowCount()) row = 0;
      if (`${row}:${col}` === started) break;
    }
    // TASK 146 (find-go/replace): the trial's Replace reports "not found" with the same box as Find.
    this.designer.showMessageBox(msg(this.designer, 'cannotFind', 'Spread cannot find the data you are searching for.'), 'SpreadJS Designer', 2);
    return false;
  }

  replaceAll(data: SearchOptions): number {
    /* TASK 160 (live trial probe): with an EMPTY `Find what` the trial DISABLES the Replace
     * and Replace All buttons (see the template's disabledWhen) — the command path stays
     * silent too. Non-empty with 0 matches answers the cannot-find box; success answers
     * "All done, We made N replacements." — both with the WARNING icon. */
    if (!String(data.searchText ?? '').trim()) return 0;
    // TASK 149 (ex/replace-replace-all-ok etc., official): Replace All is not selection-scoped —
    // it scans the same scope as Find (active sheet or the whole workbook).
    const results = this.collected(data);
    const wb: Workbook = this.designer.getWorkbook();
    const replacement = String(data.replaceText ?? '');
    const re = regexFor(String(data.searchText ?? ''), data);
    let count = 0;
    for (const result of results) {
      const sheet = wb.getSheet(result.sheetIndex);
      if (!sheet) continue;
      // TASK 70 / TASK 146: same target semantics as `collected()` — a value cell matches
      // "Formulas" too, and the write goes back to the target the Look-in mode searched.
      const value = this.targetText(data, sheet, result.row, result.col);
      if (value == null) continue;
      const next = String(value).replace(re, replacement);
      this.writeTarget(data, sheet, result.row, result.col, re, next, replacement);
      count++;
    }
    data.results = [];
    // TASK 146 (find-go/replace OK): the trial reports Replace All through a message box —
    // "All done, We made N replacements." on success, the cannot-find text when nothing matched —
    // and leaves the Find and Replace dialog open.
    this.designer.showMessageBox(count
      ? msg(this.designer, 'replacementsMade', 'All done, We made {0} replacements.', count)
      : msg(this.designer, 'cannotFind', 'Spread cannot find the data you are searching for.'), 'SpreadJS Designer', 2);
    this.designer.invalidate();
    return count;
  }
}
