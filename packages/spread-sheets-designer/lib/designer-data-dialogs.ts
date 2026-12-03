/* Dialog openers for the Data / Formulas / Names commands: Insert Table,
 * Hyperlink, Insert Function + Function Arguments, Name Manager + New Name,
 * Data Validation, Sort, Remove Duplicates, Text to Columns, Subtotal,
 * Auto Outline, Circle Invalid Data, Goal Seek and Zoom. The class methods
 * are thin wrappers around these functions. */
import type { DesignerApi as Designer, DialogData } from './designer-api.ts';
import { pivotTablesOf, recordView, slicerWriter } from './core-internals.ts';
import { TemplateNames } from './names-generated.ts';
import { activeRanges, activeSheet, topCell } from './commands/actions.ts';
import { selectionBounds } from './commands/base.ts';
import { duplicateDataFromSelection, sortDataFromSelection, subtotalDataFromSelection, textToColumnsDataFromSelection } from './dialogs/DataDialogs.tsx';
import { currentRegion, sheetHasOutlines, type Bounds, type SortLevel } from './data-engine.ts';
import { definedNames, deleteDefinedName, quoteSheetRef, saveDefinedName, validateDefinedName } from './defined-names.ts';
import { allCategory, formulaFromArguments, functionParameters } from './function-library.ts';
import { applySelection, applySeriesFill, computeSpecialSelection, gotoNameItems, resolveReference } from './dialogs/GoToDialogs.tsx';
import { validationDefaults } from './dialogs/extra-templates.ts';
import { messageText , resolveText} from './resolve.ts';
// TASK 159: the delete-name confirmation uses the warning icon + OK/Cancel buttons (trial probe).
import { MessageBoxIcon, MessageBoxButtons } from './types.ts';

function columnName(col: number): string {
  let out = '';
  for (let n = col + 1; n > 0; n = Math.floor((n - 1) / 26)) out = String.fromCharCode(65 + ((n - 1) % 26)) + out;
  return out;
}
function columnIndexOf(label: string): number {
  let col = 0;
  for (const ch of label.toUpperCase()) col = col * 26 + ch.charCodeAt(0) - 64;
  return col - 1;
}

/**
 * TASK 68/TASK 109: like the trial, `insertTable` opens the small "Create Table"
 * dialog. TASK 109 measurement (?side=official): the range editor is prefilled
 * with the SELECTION verbatim in absolute A1 style (a single-cell selection stays
 * a single-cell table — no current-region expansion), and the header row is
 * detected from the data.
 */
export function showInsertTable(d: Designer): void {
  const sheet = activeSheet(d);
  const range = activeRanges(sheet)[0];
  const bounds = { row: Math.max(0, range?.row ?? 0), col: Math.max(0, range?.col ?? 0), rowCount: Math.max(1, range?.rowCount ?? 1), colCount: Math.max(1, range?.colCount ?? 1) };
  const region = bounds;
  const endCol = region.col + Math.max(1, region.colCount) - 1;
  const endRow = region.row + Math.max(1, region.rowCount) - 1;
  /* TASK 109: the trial's range editor prints a single-cell range as one cell. */
  const reference = region.rowCount === 1 && region.colCount === 1
    ? `$${columnName(region.col)}$${region.row + 1}`
    : `$${columnName(region.col)}$${region.row + 1}:$${columnName(endCol)}$${endRow + 1}`;
  /* TASK 109 re-measurement: the trial's table always starts with Header Row ON
   * (its 1x1 table from a numeric $B$2 has showHeader() === true); the header NAMES
   * come from the first row when it is text and fall back to Column1..n otherwise. */
  const headers: string[] = [];
  const cc = Math.max(1, region.colCount);
  const hasHeaders = true;
  for (let i = 0; i < cc; i++) {
    const value = sheet.getValue(region.row, region.col + i);
    headers.push(typeof value === 'string' ? value : `Column${i + 1}`);
  }
  d.showDialog(TemplateNames.InsertTableDialogTemplate ?? 'insertTableDialogTemplate', { range: reference, hasHeaders, headers: headers.join(', '), tableStyle: 'medium2' },
    (data) => {
      d.runUndoable('applyTable', { data });
      /* TASK 146 battery (table-chart/insertTable/ok, official probe): after creating the table the
       * trial expands the selection to the whole table and moves the active cell to its top-left. */
      const all = sheet.tables.all();
      const created = all[all.length - 1] as { range(): { row: number; col: number; rowCount: number; colCount: number } } | undefined;
      if (created) {
        const area = created.range();
        sheet.setActiveCell(area.row, area.col);
        sheet.setSelection(area.row, area.col, area.rowCount, area.colCount);
      }
    }, (error) => { if ((error as Error)?.message !== 'Cancelled') d.showMessageBox(String(error), messageText(d, 'createTable', 'Create Table'), 3); });
}
export function showHyperlink(d: Designer): void {
  const sheet = activeSheet(d);
  const { row, col } = topCell(sheet);
  const current = sheet.getHyperlink(row, col);
  const targets = ['blank', 'self', 'parent', 'top'];
  /* TASK 146 (links-comments/insertHyperLink val "Text to display:"): the trial prefills the field
   * EMPTY (the cell keeps its own text); an empty field on OK must not change the cell value. */
  const prefillText = '';
  d.showDialog(TemplateNames.HyperlinkDialogTemplate ?? 'hyperlinkDialogTemplate', {
    text: prefillText, address: String(current?.url ?? ''), tooltip: String(current?.tooltip ?? ''),
    // TASK 146 (links-comments/insertHyperLink struct + OK probes): the trial's color combos start EMPTY
    // (the themed `hyperlink`/`followedHyperlink` colors are applied on OK).
    target: targets[Number(current?.target ?? 0)] ?? 'blank', linkColor: String(current?.linkColor ?? ''), visitedLinkColor: String(current?.visitedLinkColor ?? ''),
    reference: '', email: '', subject: '', remove: false,
  },
    (data) => d.runUndoable('applyHyperlink', { data }), (error) => { if ((error as Error)?.message !== 'Cancelled') d.showMessageBox(String(error), messageText(d, 'hyperlink', 'Hyperlink'), 3); });
}
/** Formulas ▸ Insert Function: search, category gallery and function gallery. */
export function showInsertFunction(d: Designer): void {
  d.showDialog(TemplateNames.InsertFunctionDialogTemplate ?? 'insertFunctionDialogTemplate', { category: allCategory, search: '', function: 'ABS' },
    (data) => d.openFunctionArguments(String(data.function ?? 'ABS')));
}
/**
 * Opens the Function Arguments dialog (the trial's `moreFunctionDialogTemplate`)
 * for one function. It is reached from Insert Function and straight from a
 * Formulas tab gallery, and OK writes the formula into the active cell.
 */
export function openFunctionArguments(d: Designer, name: string): void {
  const parameters = functionParameters(name);
  d.showDialog(TemplateNames.MoreFunctionDialogTemplate ?? 'moreFunctionDialogTemplate',
    { function: name, args: parameters.map(() => '') },
    (data) => {
      const formula = formulaFromArguments(name, Array.isArray(data.args) ? data.args.map(String) : []);
      d.insertFormula(formula);
    });
}
/** Writes a finished formula into the active cell through the undoable editor. */
export function insertFormula(d: Designer, formula: string): void {
  const sheet = activeSheet(d);
  const { row, col } = topCell(sheet);
  const text = formula.startsWith('=') ? formula : `=${formula}`;
  d._rangePick = null;
  d.runUndoable('editCell', { row, col, value: text });
  d.invalidate();
}
/** Name Manager: the names grid, the trial's filters and its toolbar. */
export function showNameManager(d: Designer): void {
  const items = definedNames(d.getWorkbook());
  d.showDialog(TemplateNames.NameManagerDialogTemplate ?? 'nameManagerDialogTemplate',
    { names: items, selected: items[0]?.id ?? '', filter: '', sort: { key: 'name', direction: 1 } }, () => undefined);
}
/** Go To (Find & Select): names list + reference editor; OK selects the range. */
export function showGoTo(d: Designer): void {
  d.showDialog(TemplateNames.GotoDialogTemplate ?? 'gotoDialogTemplate',
    { names: gotoNameItems(d), reference: '' },
    (data) => {
      const reference = String(data.reference ?? '').trim();
      const resolved = resolveReference(d, reference);
      if (!resolved) {
        /* TASK 149b (live official probe, Go To + OK with nothing resolvable): the trial answers a
         * 'SpreadJS Designer' box ("The text you entered is not a valid reference or defined
         * name.") and keeps the dialog open. The preValidate hook below fires this in the live
         * flow; the callback stays defensive so command/mouse-free paths behave the same. */
        const text = reference
          ? messageText(d, 'gotoMissingRange', 'This formula is missing a range reference or a defined name.')
          : messageText(d, 'gotoTextNotValid', 'The text you entered is not a valid reference or defined name.');
        d.showMessageBox(text, 'SpreadJS Designer', 2);
        return;
      }
      // TASK 149 (ex/goto-ref-cross-ok, official): a `Sheet!ref` target ACTIVATES that sheet first.
      const wb = d.getWorkbook();
      const targetIndex = wb.getSheetIndex(resolved.sheet.name());
      if (targetIndex >= 0 && wb.getActiveSheetIndex() !== targetIndex) wb.setActiveSheetIndex(targetIndex);
      resolved.sheet.setActiveCell(resolved.bounds.row, resolved.bounds.col);
      applySelection(d, resolved.sheet, [resolved.bounds], resolved.bounds);
      if (resolved.name) d.setNameBoxSelection(resolved.name, resolved.bounds.row, resolved.bounds.col);
      d.invalidate();
    }, undefined, (data) => {
      /* TASK 149 (ex/goto-ref-empty/bad-ok, official): the trial validates on OK — the dialog STAYS
       * open and a 'SpreadJS Designer' message box names the exact failure. */
      const reference = String(data.reference ?? '').trim();
      if (!reference) {
        d.showMessageBox(messageText(d, 'gotoTextNotValid', 'The text you entered is not a valid reference or defined name.'), 'SpreadJS Designer', 2);
        return false;
      }
      if (!resolveReference(d, reference)) {
        d.showMessageBox(messageText(d, 'gotoMissingRange', 'This formula is missing a range reference or a defined name.'), 'SpreadJS Designer', 2);
        return false;
      }
      return true;
    });
}
/** Go To Special: the trial's `Select` groups; OK applies the computed selection. */
export function showGoToSpecial(d: Designer): void {
  d.showDialog(TemplateNames.GotoSpecialDialogTemplate ?? 'gotoSpecialDialogTemplate',
    { option: 'notes', numbers: true, text: true, logicals: true, errors: true },
    (data) => {
      const result = computeSpecialSelection(d, data as never);
      if (!result) {
        // TASK 149 (ex/gotospecial r-Objects-ok, official): the trial's "Objects" group answers with
        // its own 'No objects found' box; every other group keeps 'No cells were found.'.
        const empty = String((data as { option?: string }).option ?? '') === 'objects';
        d.showMessageBox(messageText(d, empty ? 'noObjectsFound' : 'noCellsFound', empty ? 'No objects found' : 'No cells were found.'), 'SpreadJS Designer', 2);
        return;
      }
      const sheet = activeSheet(d);
      if (result.ranges.length) applySelection(d, sheet, result.ranges, result.active);
      d.invalidate();
    });
}
/** Series (Home > Fill): fills the selection through the core's `fillAuto`. */
export function showSeries(d: Designer): void {
  const sheet = activeSheet(d);
  const selection = activeRanges(sheet)[0] ?? { row: sheet.getActiveRowIndex(), col: sheet.getActiveColumnIndex(), rowCount: 1, colCount: 1 };
  const scope: Bounds = {
    row: Math.max(0, selection.row), col: Math.max(0, selection.col),
    rowCount: selection.rowCount < 0 ? sheet.getRowCount() - selection.row : Math.max(1, selection.rowCount),
    colCount: selection.colCount < 0 ? sheet.getColumnCount() - selection.col : Math.max(1, selection.colCount),
  };
  // The trial remembers the last dialog options instead of re-deriving them from the new selection.
  const previous = d._seriesSettings;
  d.showDialog(TemplateNames.FillSeriesDialogTemplate ?? 'fillSeriesDialogTemplate',
    {
      seriesIn: previous?.seriesIn ?? (scope.rowCount >= scope.colCount ? 'columns' : 'rows'),
      type: previous?.type ?? 'linear',
      unit: previous?.unit ?? 'day',
      trend: previous?.trend ?? false,
      step: previous?.step ?? '1',
      stop: previous?.stop ?? '',
    },
    (data) => {
      const options = {
        seriesIn: String(data.seriesIn ?? 'columns'),
        type: String(data.type ?? 'linear'),
        unit: String(data.unit ?? 'day'),
        trend: data.trend === true,
        step: String(data.step ?? '1'),
        stop: String(data.stop ?? ''),
      };
      d._seriesSettings = options;
      applySeriesFill(d.gc, sheet, scope, options);
      d.invalidate();
    });
}
export function showNewName(d: Designer, previousId?: string): void {
  const wb = d.getWorkbook(), sheet = activeSheet(d), { row, col } = topCell(sheet);
  const previous = definedNames(wb).find((item) => item.id === previousId);
  const scopes = [{ text: resolveText('${res.dialogs.workbook}', d.resources) || 'Workbook', value: 'Workbook' }, ...Array.from({ length: wb.getSheetCount() }, (_, i) => ({ text: wb.getSheet(i).name(), value: wb.getSheet(i).name() }))];
  const sheetReference = quoteSheetRef(sheet.name());
  /* TASK 146 (functions/defineName val "New Name - Refer to:"): the trial prefills the whole
   * selection ("=Data!$B$2:$C$5"), not just the active cell. TASK 159 (live both-sides probe):
   * a 1x1 selection the trial shows COLLAPSED — `=Data!$B$2`, never `=Data!$B$2:$B$2`. */
  const sel = (sheet.getSelections?.() ?? []).find((range: { row?: number; col?: number; rowCount?: number; colCount?: number } | null) => !!range && (range.rowCount ?? 0) > 0 && (range.colCount ?? 0) > 0);
  const refers = sel && ((sel.rowCount ?? 0) > 1 || (sel.colCount ?? 0) > 1)
    ? `=${sheetReference}!$${columnName(sel.col ?? col)}$${(sel.row ?? row) + 1}:$${columnName((sel.col ?? col) + (sel.colCount ?? 1) - 1)}$${(sel.row ?? row) + (sel.rowCount ?? 1)}`
    : `=${sheetReference}!$${columnName(sel?.col ?? col)}$${(sel?.row ?? row) + 1}`;
  d.showDialog(TemplateNames.NewNameTemplate ?? 'newNameTemplate', {
    // TASK 108 (trial probe): editing an existing name opens the same dialog titled "Edit Name";
    // a NEW name keeps the template's own title (TASK 146 struct battery: "New Name on both sides";
    // the TASK 149 "New Name - Refer to:" label is covered by the DialogHost title seeding, F148).
    name: previous?.name ?? '', refersTo: previous?.refersTo ?? refers,
    comment: previous?.comment ?? '', scope: previous?.scope ?? 'Workbook', scopes,
    dialogTitle: previous ? messageText(d, 'editNameTitle', 'Edit Name') : undefined,
  }, (data) => {
    // TASK 149 (ex/new-name-bad-ref-ok, official): an unparseable Refer to closes the dialog and
    // stores nothing — no message box.
    // TASK 159 (`.probe/t159/w11-dialogstack.json`, both sides): the trial closes New/Edit Name and
    // the SAME Name Manager underneath stays (parked dialog restored). Re-showing the template
    // stacked a second one; the live NameManager re-renders its rows, so invalidate is enough.
    try { saveDefinedName(wb, data, previousId, { row, col }); } catch { /* trial: silent */ }
    d.invalidate();
  },
  (error) => { if ((error as Error)?.message !== 'Cancelled') d.showMessageBox(String((error as Error)?.message ?? error), previous ? messageText(d, 'editNameTitle', 'Edit Name') : messageText(d, 'newNameTitle', 'New Name'), 3); },
  (data) => {
    try { validateDefinedName(wb, data, previousId); return true; }
    catch (error) {
      // TASK 149 (ex/new-name dup-name/bad-name/empty-name-ok, official): 'SpreadJS Designer' box,
      // OK only, the dialog stays open behind it.
      const e = error as Error & { messageKey?: string };
      const fallback = String(e?.message ?? error);
      d.showMessageBox(e?.messageKey ? messageText(d, e.messageKey, fallback) : fallback, 'SpreadJS Designer', 1);
      return false;
    }
  });
}
export function deleteName(d: Designer, id: string): void {
  deleteDefinedName(d.getWorkbook(), id);
  // TASK 159 (both-sides probe): the trial updates the open Name Manager in place — re-showing the
  // template stacked a second dialog (the rows are live now, so a repaint is enough). Called while
  // no manager is open (API path), nothing is shown, like the trial.
  const nmName = TemplateNames.NameManagerDialogTemplate ?? 'nameManagerDialogTemplate';
  const managerOpen = d.dialog?.name === nmName || (d as unknown as { _dialogBelow?: { name: string }[] })._dialogBelow?.some((entry) => entry.name === nmName);
  if (managerOpen) d.invalidateNow(); else showNameManager(d);
}
/**
 * The trial confirms before removing a name: a message box with the name in
 * the sentence. Deleting does not create an undo unit there, so neither do we.
 */
export function confirmDeleteName(d: Designer, id: string): void {
  const entry = definedNames(d.getWorkbook()).find((item) => item.id === id);
  if (!entry) return;
  // TASK 159 (`.probe/t159/w4b-formulas.json` nm_del_confirm, both sides + screenshot
  // w4b-official-calcmenu.png): the trial's box is the WARNING icon with OK *and* Cancel.
  d.showMessageBox(messageText(d, 'deleteNameConfirm', 'Are you sure you want to delete the name {0}?', [entry.name]), 'SpreadJS Designer', MessageBoxIcon.warning, (result: number) => {
    if (result === 1 || result === 2) deleteName(d, id);
  }, undefined, MessageBoxButtons.okCancel);
}
export function showDataValidation(d: Designer): void {
  const sheet = activeSheet(d), { row, col } = topCell(sheet);
  const validator = sheet.getDataValidator(row, col);
  const data: Record<string, unknown> = { ...validationDefaults };
  data.highlightColor = '#FF0000'; // TASK 146 battery (validation/dataValidation): the trial's dialog installs `#FF0000`, the raw API default stays `red`.
  if (validator) {
    const types = recordView(d.gc.Spread.Sheets.DataValidation.CriteriaType);
    const labels: Record<string, string> = { wholeNumber: 'Whole number', decimalValues: 'Decimal', list: 'List', date: 'Date', time: 'Time', textLength: 'Text length', custom: 'Custom' };
    data.validationType = Object.entries(labels).find(([key]) => types[key] === validator.type())?.[1] ?? 'Any value';
    data.operator = validator.comparisonOperator(); data.source = validator.value1(row, col) ?? ''; data.formula2 = validator.value2(row, col) ?? '';
    // Every option key below is a contract getter on the validator; read them through this typed table.
    const optionGetters: Record<string, () => unknown> = {
      ignoreBlank: () => validator.ignoreBlank(), inCellDropdown: () => validator.inCellDropdown(),
      showErrorMessage: () => validator.showErrorMessage(), showInputMessage: () => validator.showInputMessage(),
      errorTitle: () => validator.errorTitle(), errorMessage: () => validator.errorMessage(),
      inputTitle: () => validator.inputTitle(), inputMessage: () => validator.inputMessage(),
      errorStyle: () => validator.errorStyle(),
    };
    for (const key of Object.keys(optionGetters)) data[key] = optionGetters[key]();
    const highlight = validator.highlightStyle();
    if (highlight && typeof highlight === 'object') {
      data.highlightType = highlight.type ?? 0;
      data.highlightColor = highlight.color ?? 'red';
      data.highlightPosition = highlight.position ?? 4;
      data.highlightImage = highlight.image ?? '';
    }
  }
  d.showDialog(TemplateNames.DataValidationDialogTemplate ?? 'dataValidationDialogTemplate', data,
    (submitted) => {
      /* TASK 146 battery (validation/dataValidation): the trial's dialog passes numeric bounds through to the
       * validator (`expected: 1`, not `"1"`); a plain numeric string is coerced, formulas stay text.
       * TASK 149 (ex/dv-settings-textlen-between-official): Text length bounds stay STRINGS ("2"/"5"). */
      const coerceKind = String(submitted.validationType ?? '') !== 'Text length';
      const coerce = (value: unknown): unknown => {
        const text = String(value ?? '').trim();
        return coerceKind && text !== '' && !text.startsWith('=') && isFinite(Number(text)) ? Number(text) : value;
      };
      /* TASK 149 (ex/dv-settings-date-pair-ok, official): a typed date is stored as the trial's OADate
       * marker ("/OADate(46023)/" for 1/1/2026) — handing the core a Date serializes exactly that. */
      const asDate = (value: unknown): unknown => {
        const text = String(value ?? '').trim();
        if (!text || text.startsWith('=')) return value;
        const stamp = Date.parse(text);
        return Number.isNaN(stamp) ? value : new Date(stamp);
      };
      const temporal = String(submitted.validationType ?? '') === 'Date';
      const prepared: DialogData = {
        ...submitted,
        source: temporal ? asDate(coerce(submitted.source)) : coerce(submitted.source),
        formula1: temporal ? asDate(coerce(submitted.formula1)) : coerce(submitted.formula1),
        formula2: temporal ? asDate(coerce(submitted.formula2)) : coerce(submitted.formula2),
      };
      d.runUndoable('applyDataValidation', { data: prepared });
    }, (error) => { if ((error as Error)?.message !== 'Cancelled') d.showMessageBox(String(error), messageText(d, 'dataValidation', 'Data Validation'), 3); },
    (submitted) => {
      /* TASK 146 battery (validation/dataValidation, official probe): with a two-value criteria
       * (`between`/`not between`) the trial refuses OK — message box "You must enter both a Maximum
       * and a Minimum." — and keeps the Data Validation dialog open. */
      const kind = String(submitted.validationType ?? 'Any value');
      const operator = Number(submitted.operator ?? 0);
      const twoValue = kind === 'Whole number' || kind === 'Decimal' || kind === 'Date' || kind === 'Time' || kind === 'Text length';
      const empty = (v: unknown) => String(v ?? '').trim() === '';
      /* TASK 149 (ex/dv-settings-allow-*-official): the trial validates every criteria on OK and
       * keeps the dialog open — per-kind messages ("You must enter a Source." for List,
       * "You must enter a Formula." for Custom, "You must enter both an End Date and a Start
       * Date." for a half-filled Date pair, the Maximum/Minimum pair message otherwise). */
      if (kind === 'List' && empty(submitted.source)) {
        d.showMessageBox(messageText(d, 'youMustEnterASource', 'You must enter a Source.'), 'SpreadJS Designer', 1);
        return false;
      }
      if (kind === 'Custom' && empty(submitted.source)) {
        d.showMessageBox(messageText(d, 'youMustEnterAFormula', 'You must enter a Formula.'), 'SpreadJS Designer', 1);
        return false;
      }
      if (twoValue && (operator === 6 || operator === 7) && (empty(submitted.source) || empty(submitted.formula2))) {
        const pairMessage = kind === 'Date' ? messageText(d, 'youMustEnterBothAnEndDateAndAStartDate', 'You must enter both an End Date and a Start Date.')
          : messageText(d, 'youMustEnterBothAMaximumAndAMinimum', 'You must enter both a Maximum and a Minimum.');
        d.showMessageBox(pairMessage, 'SpreadJS Designer', 1);
        return false;
      }
      return true;
    });
}
/** Custom Sort dialog. The trial keeps the level list for the whole session. */
export function showSort(d: Designer): void {
  /* TASK 135 battery (customSortData/customSortEditing.after.sel): opening the Sort
   * dialog moves the sheet selection down by one row (the trial treats the first
   * row as the header: A1:C5 → A2:C5, active cell A2) — before computing the levels. */
  const sortSheet = activeSheet(d);
  const sortSel = sortSheet.getSelections()[0];
  const data = sortDataFromSelection(d, d._sortSettings);
  /* TASK 146 battery (customSortData/cancel): the trial only moves the selection when it
   * INCLUDES the region's header row (A1:C5 → A2:C5). A selection that already starts below
   * the header (B2:C5 in the A1:C5 block) is left untouched, so a Cancel leaves the workbook
   * unchanged. */
  const sortRegion = data.region as Bounds;
  if (sortSel && sortSel.row >= 0 && sortSel.col >= 0 && sortSel.rowCount > 1 && sortSel.colCount > 0 && data.hasHeaders === true && sortSel.row === sortRegion.row && sortRegion.rowCount > 1) {
    // setActiveCell FIRST, then setSelection: our core (like the official) collapses an
    // existing range to the active cell when setActiveCell runs after setSelection, which
    // would leave the launcher showing only A2 instead of the A2:C5 data block.
    sortSheet.setActiveCell(sortSel.row + 1, sortSel.col);
    sortSheet.setSelection(sortSel.row + 1, sortSel.col, sortSel.rowCount - 1, sortSel.colCount);
  }
  d.showDialog(TemplateNames.CustomSortDialogTemplate ?? 'customSortDialogTemplate', data,
    (submitted) => {
      // TASK 146 battery (sort-filter/customSortData, official): OK with an incomplete level applies
      // NOTHING — the dialog stays open (the preValidate hook below answers the trial's box in the
      // live flow; this guard keeps direct/command commits equally inert for the same input).
      if (!Array.isArray(submitted.levels) || !(submitted.levels as SortLevel[]).every((level) => (level.column ?? -1) >= 0)) return;
      d._sortSettings = { levels: submitted.levels as SortLevel[], hasHeaders: submitted.hasHeaders as boolean, byRows: submitted.byRows as boolean };
      d.runUndoable('applySort', { data: submitted });
      /* TASK 149 (ex/sort-headersel full-az-ok, official): after a successful sort the trial expands
       * the selection to the whole sorted region (header row included) and clears the active cell
       * (JSON `activeRow`/`activeCol` go missing); when the selection already equalled the region it
       * stays untouched. */
      const region = submitted.region as Bounds;
      const sheet = activeSheet(d);
      const current = sheet.getSelections()[0];
      if (region && region.row >= 0 && current && (current.row !== region.row || current.col !== region.col || current.rowCount !== region.rowCount || current.colCount !== region.colCount)) {
        sheet.setSelection(region.row, region.col, region.rowCount, region.colCount);
        // The trial clears the active cell (its JSON then omits activeRow/activeCol as null) — in
        // the core that is the internal active slot set to null (getActive*Index then reads 0).
        const owner = sheet as unknown as { activeRow: number | null; activeCol: number | null };
        owner.activeRow = null;
        owner.activeCol = null;
      }
    }, (error) => { if ((error as Error)?.message !== 'Cancelled') d.showMessageBox(String(error), messageText(d, 'sort', 'Sort'), 3); },
    // TASK 146 battery (sort-filter/customSortData, official probe): OK with a level whose "Sort by"
    // column was never chosen does NOT close the trial's dialog — it silently refuses to apply.
    // TASK 149 (ex/sort by-empty/headers-off/add-level-ok, official): the refusal answers with the
    // trial's message box 'All sort criteria must have a column or row specified…'.
    (submitted) => {
      const complete = !Array.isArray(submitted.levels) || (submitted.levels as SortLevel[]).every((level) => (level.column ?? -1) >= 0);
      if (!complete) d.showMessageBox(messageText(d, 'sortCriteriaMissingColumn', 'All sort criteria must have a column or row specified. Check the selected sort criteria and try again.'), 'SpreadJS Designer', 1);
      return complete;
    });
}
/**
 * TASK 108 (trial probe): the Group.../Ungroup... dialogs — one card, Rows/Columns radios,
 * OK commits one outline level over the selection. Ungroup drops one level inside the range
 * and keeps surrounding levels (the trial's `ungroupRange`).
 */
export function showGroupDialog(d: Designer, kind: 'group' | 'ungroup'): void {
  const sheet = activeSheet(d);
  const selection = sheet.getSelections()[0];
  const wholeRows = !!selection && selection.row >= 0 && selection.col < 0;
  const wholeColumns = !!selection && selection.row < 0;
  // TASK 108 (trial probe): with whole rows (or whole columns) already selected the trial
  // does NOT ask — the axis is known and it groups/ungroups that selection directly.
  // The Rows/Columns dialog appears only for a plain cell range.
  if (wholeRows || wholeColumns) {
    const axis = wholeColumns ? 'columns' : 'rows';
    d.runUndoable(kind === 'group' ? 'applyGroup' : 'applyUngroup', { data: { axis } });
    d.invalidate();
    return;
  }
  const data: Record<string, unknown> = { axis: 'rows' };
  d.showDialog(kind, data,
    (submitted) => d.runUndoable(kind === 'group' ? 'applyGroup' : 'applyUngroup', { data: submitted }),
    (error) => { if ((error as Error)?.message !== 'Cancelled') d.showMessageBox(String(error), messageText(d, kind, kind === 'group' ? 'Group' : 'Ungroup'), 3); });
}

export function showRemoveDuplicates(d: Designer): void {
  const data = duplicateDataFromSelection(d);
  d.showDialog(TemplateNames.RemoveDuplicatesTemplate ?? 'removeDuplicatesTemplate', data, (submitted) => {
    const args: DialogData = { data: submitted, result: null };
    d.runUndoable('removeDuplicatesApply', args);
    const result = args.result as { removed: number; unique: number } | null;
    if (!result) {
      d.showMessageBox(messageText(d, 'removeDuplicatesOutline', 'You cannot remove duplicate information when the range has an outline. To remove duplicates, clear the outline and perform the remove duplicates operation again.'), 'SpreadJS Designer', 2);
      return;
    }
    d.showMessageBox(result.removed
      ? `${result.removed} duplicate values found and removed; ${result.unique} unique values remain.`
      : 'No duplicate values found.', 'SpreadJS Designer', 1);
  });
}
export function showTextToColumns(d: Designer): void {
  const data = textToColumnsDataFromSelection(d);
  const run = (submitted: DialogData): void => {
    const args: DialogData = { data: submitted };
    d.runUndoable('splitTextToColumns', args);
    if (args.needsReplace) {
      // The trial warns before overwriting live cells outside the source range.
      d.showMessageBox(messageText(d, 'replaceDataConfirm', "There's already data here. Do you want to replace it?"), 'SpreadJS Designer', 2, () => {
        d.runUndoable('splitTextToColumns', { data: { ...submitted, confirmed: true } });
      });
    }
  };
  d.showDialog(TemplateNames.TextToColumnDialogWizardStep1Template ?? 'textToColumnDialogWizardStep1Template', data,
    run, (error) => { if ((error as Error)?.message !== 'Cancelled') d.showMessageBox(String(error), messageText(d, 'textToColumns', 'Text to Columns'), 3); });
}
export function showSubtotal(d: Designer): void {
  /* TASK 158 (`.probe/t158/probe-official4.mjs`): the trial refuses with a message box
   * BEFORE opening the dialog when the selection covers a single row:
   * "This can't be applied to the selected range. Select more than one row for range and
   * try again." (title "SpreadJS Designer", OK button only). */
  if (selectionBounds(activeSheet(d)).rowCount < 2) {
    d.showMessageBox(messageText(d, 'subtotalInvalidRange', "This can't be applied to the selected range. Select more than one row for range and try again."), 'SpreadJS Designer', 2);
    return;
  }
  const data = subtotalDataFromSelection(d);
  d.showDialog(TemplateNames.SubTotalDialogTemplate ?? 'subTotalDialogTemplate', data,
    (submitted) => d.runUndoable('applySubtotal', { data: submitted }),
    (error) => { if ((error as Error)?.message !== 'Cancelled') d.showMessageBox(String(error), messageText(d, 'subtotal', 'Subtotal'), 3); });
}
/** The Subtotal dialog's Remove button: strip subtotal rows and outlines. */
export function removeSubtotalsNow(d: Designer, data?: DialogData): void {
  void data;
  d.runUndoable('removeSubtotals', {});
}
/** Group ▸ Auto Outline; the trial asks before touching an existing outline. */
export function showAutoOutline(d: Designer): void {
  const sheet = activeSheet(d);
  const run = (): void => {
    const selection = activeRanges(sheet)[0];
    const bounds = { row: Math.max(0, selection.row), col: Math.max(0, selection.col), rowCount: selection.rowCount < 0 ? sheet.getRowCount() - selection.row : Math.max(1, selection.rowCount), colCount: selection.colCount < 0 ? sheet.getColumnCount() - selection.col : Math.max(1, selection.colCount) };
    const region = bounds.rowCount === 1 && bounds.colCount === 1 ? currentRegion(sheet, bounds) : bounds;
    d.runUndoable('autoOutlineApply', { data: { region } });
  };
  if (sheetHasOutlines(sheet)) d.showMessageBox(messageText(d, 'modifyOutline', 'Modify existing outline?'), 'SpreadJS Designer', 2, () => run());
  else run();
}
/** Data Validation ▸ Circle Invalid Data / Clear Validation Circles. */
export function showCircleInvalidData(d: Designer): void {
  d.runUndoable('circleInvalidData', {});
}
export function showClearInvalidCircles(d: Designer): void {
  d.runUndoable('clearInvalidCircles', {});
}
export function showGoalSeek(d: Designer): void {
  const sheet = activeSheet(d);
  const { row, col } = topCell(sheet);
  const cellMatch = (raw: string): { row: number; col: number } | null => {
    const m = String(raw ?? '').trim().match(/^\$?([A-Za-z]{1,3})\$?(\d+)$/);
    if (!m) return null;
    const cellCol = columnIndexOf(m[1]!.replace(/\$/g, ''));
    const cellRow = Number(m[2]) - 1;
    return cellCol >= 0 && cellRow >= 0 ? { row: cellRow, col: cellCol } : null;
  };
  d.showDialog(TemplateNames.GoalSeekDialogTemplate ?? 'GoalSeekDialogTemplate', { formulaCell: `$${columnName(col)}$${row + 1}`, goal: '', changingCell: '', maxIterations: 200, tolerance: 0.001 }, (data) => {
    const target = cellMatch(String(data.formulaCell ?? ''));
    const changing = cellMatch(String(data.changingCell ?? ''));
    const goal = Number(data.goal ?? '');
    const maximumIterations = Number(data.maxIterations ?? 200) || 200;
    const tolerance = Number(data.tolerance ?? 0.001) || 0.001;
    const gp = d.gc.Spread.Sheets.CalcEngine?.goalSeek;
    if (!gp) throw new Error(messageText(d, 'goalSeekUnavailable', 'Goal Seek is not available'));
    // Same chain as the validator above (the trial keeps its dialog open on every failure);
    // a caller that submits straight through — e.g. the TASK 68 harness via `closeDialog` —
    // must see the same message box, so these throw instead of returning silently.
    if (!target) throw new Error(messageText(d, 'goalSeekReferenceInvalid', "Reference isn't valid."));
    if (String(sheet.getFormula(target.row, target.col) ?? '') === '') throw new Error(messageText(d, 'goalSeekFormulaCellRequired', 'Cell must contain a formula.'));
    if (String(data.goal ?? '').trim() === '' || !Number.isFinite(goal)) throw new Error(messageText(d, 'goalSeekNumericEntry', 'Your entry cannot be used. An integer or decimal number may be required.'));
    if (!changing) throw new Error(messageText(d, 'goalSeekReferenceInvalid', "Reference isn't valid."));
    // TASK 108 (trial probe): the search targets the dialog's "Set cell" (not the active
    // cell); the changing cell is restored when the trial could not reach the goal.
    const keep = sheet.getValue(changing.row, changing.col);
    // The contract's IGoalSeekOptions marks every member required; the dialog needs no
    // per-iteration progress, so `callback` is asserted away and our goalSeek defaults it.
    const result = gp(sheet, changing.row, changing.col, sheet, target.row, target.col, goal, { maximumIterations, tolerance } as unknown as Parameters<typeof gp>[7]);
    void Promise.resolve(result).then((succeeded) => {
      const current = Number(sheet.getValue(target.row, target.col));
      // The trial shows the (still changed) value in the status dialog and rolls the changing
      // cell back only when the dialog closes on a failure (probe: B7 stayed huge while open).
      const restore = (): void => { if (!succeeded) { sheet.setValue(changing.row, changing.col, keep); d.invalidate(); } };
      d.showDialog(TemplateNames.GoalSeekStatusDialogTemplate ?? 'GoalSeekStatusDialogTemplate', {
        goalSeekMessage: messageText(d, succeeded ? 'goalSeekFoundMessage' : 'goalSeekNoSolutionMessage',
          succeeded ? 'Goal Seeking with Cell {0} found a solution.' : 'Goal Seeking with Cell {0} may not have found a solution.', [String(data.formulaCell)]),
        goalSeekTargetValue: messageText(d, 'goalSeekTargetValue', 'Target value:'),
        goalSeekCurrentValue: messageText(d, 'goalSeekCurrentValue', 'Current value:'),
        goalSeekTarget: String(goal), goalSeekCurrent: String(current),
      }, restore, restore);
      d.invalidate();
    });
  }, (error) => { if ((error as Error)?.message !== 'Cancelled') d.showMessageBox(String((error as Error)?.message ?? error), messageText(d, 'goalSeek', 'Goal Seek'), 3); },
  (data) => {
    // Trial validation chain (TASK 108 probe on `?side=official`, three boxes, all titled
    // "Goal Seek", dialog stays open): Set cell without a formula -> `Cell must contain a
    // formula.`; To value empty/non-numeric -> `Your entry cannot be used. An integer or
    // decimal number may be required.`; changing cell empty/invalid -> `Reference isn't valid.`
    // The trial renders these three with the yellow warning triangle (icon type 2), not the red error.
    const target = cellMatch(String(data.formulaCell ?? ''));
    if (!target || String(sheet.getFormula(target.row, target.col) ?? '') === '') {
      d.showMessageBox(messageText(d, 'goalSeekFormulaCellRequired', 'Cell must contain a formula.'), messageText(d, 'goalSeek', 'Goal Seek'), 2);
      return false;
    }
    const goalRaw = String(data.goal ?? '').trim();
    if (goalRaw === '' || !Number.isFinite(Number(goalRaw))) {
      d.showMessageBox(messageText(d, 'goalSeekNumericEntry', 'Your entry cannot be used. An integer or decimal number may be required.'), messageText(d, 'goalSeek', 'Goal Seek'), 2);
      return false;
    }
    if (!cellMatch(String(data.changingCell ?? ''))) {
      d.showMessageBox(messageText(d, 'goalSeekReferenceInvalid', "Reference isn't valid."), messageText(d, 'goalSeek', 'Goal Seek'), 2);
      return false;
    }
    return true;
  });
}
/**
 * TASK 68: Insert Slicer (Data ribbon). The trial lists the pivot-table fields
 * of the active sheet; with none (like the plain comparison workbook) the list
 * stays empty. OK creates a `sheet.slicers` entry per checked field through the
 * public `add(name, target, item, style, SlicerType.pivotTable)` + `position()` API.
 */
export function showInsertSlicerDialog(d: Designer): void {
  const sheet = activeSheet(d);
  const fields: { id: string; pivot: string; field: string; checked: boolean }[] = [];
  for (const pivot of pivotTablesOf(sheet).all()) {
    for (const sourceField of pivot.getSourceFields?.() ?? []) {
      const label = String(sourceField.caption ?? sourceField.fieldName ?? sourceField.name ?? '');
      if (label) fields.push({ id: `${pivot.name()}::${label}`, pivot: String(pivot.name()), field: label, checked: false });
    }
  }
  d.showDialog(TemplateNames.InsertSlicerDialogTemplate ?? 'insertSlicerDialogTemplate', { fields }, (data) => {
    const chosen = ((data.fields as { pivot: string; field: string; checked?: boolean }[]) ?? []).filter((item) => item.checked);
    if (!chosen.length) return;
    const slicers = slicerWriter(sheet);
    const slicerType = d.gc.Spread.Sheets.Slicers.SlicerType.pivotTable;
    const range = activeRanges(sheet)[0];
    let top = (Math.max(0, range?.row ?? 0) + Math.max(1, range?.rowCount ?? 1) + 1) * 20;
    for (const item of chosen) {
      const name = `${item.field} Slicer`.replace(/[\\/*?:[\]]/g, ' ');
      const created = slicers.add(name, item.pivot, item.field, undefined, slicerType);
      created.position?.({ x: (Math.max(0, range?.col ?? 0) + 7) * 90, y: top });
      top += 280;
    }
    d.invalidate();
  }, (error) => { if ((error as Error)?.message !== 'Cancelled') d.showMessageBox(String(error), messageText(d, 'insertSlicer', 'Insert Slicer'), 3); });
}

export function showZoom(d: Designer): void {
  const sheet = activeSheet(d);
  const percent = Math.round((sheet.zoom?.() ?? 1) * 100);
  const presets = ['200', '100', '75', '50', '25'];
  const choice = presets.includes(String(percent)) ? String(percent) : 'custom';
  d.showDialog(TemplateNames.ZoomDialogTemplate ?? 'zoomDialogTemplate', { choice, custom: percent }, (data) => {
    if (data.choice === 'fit') { d.zoomToSelection(); d.invalidate(); return; }
    const percentValue = data.choice === 'custom' ? Number(data.custom ?? 100) : Number(data.choice);
    if (!Number.isFinite(percentValue)) return;
    sheet.zoom(Math.min(400, Math.max(10, percentValue)) / 100);
    d.invalidate();
  });
}
