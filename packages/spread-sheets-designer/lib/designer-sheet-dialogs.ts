/* Dialog openers for sheet-level commands: Protect Sheet / Workbook (and the
 * Unprotect dialogs), Focus Cell toggles, Zoom-to-selection, Move or Copy
 * Sheet, Unhide Sheet, Row Height / Column Width and the Spread / Sheet
 * Settings dialogs with their companion managers. The class methods are thin
 * wrappers around these functions. */
import type { DesignerApi as Designer } from './designer-api.ts';
import { TemplateNames } from './names-generated.ts';
import { activeRanges, activeSheet, topCell } from './commands/actions.ts';
import { cellTypesNamespace, internals, type Worksheet } from './core-internals.ts';
import { messageText } from './resolve.ts';
import {
  applySettings, namedPatternEdits, readSettings, settingsTabForCommand, sheetSettingTabs, spreadSettingTabs,
  userCustomLists, workbookSettingsOwner, worksheetSettingsOwner, type SettingValue,
} from './settings-model.ts';

/** Official Protect Sheet dialog: 18 permission checkboxes plus an optional password. */
export function showProtectSheet(d: Designer, sheetArg?: Worksheet): void {
  const targetSheet = sheetArg ?? activeSheet(d);
  const protectTemplate = TemplateNames.ProtectSheetDialogTemplate ?? 'protectSheetDialogTemplate';
  d.showDialog(protectTemplate, {
    // TASK 146 (protectSheet/ok, official probe): OK with a password does NOT close the dialog —
    // the trial keeps Protect Sheet open (values intact) under the Confirm Password companion.
    _keepOpenOnOk: true,
    password: '',
    allowSelectLockedCells: true, allowSelectUnlockedCells: true,
    formatCells: false, allowSort: false, allowFilter: false,
    allowResizeRows: false, allowResizeColumns: false, allowUsePivotTable: false,
    allowEditObjects: false, allowEditScenarios: false,
    allowDragInsertRows: false, allowDragInsertColumns: false,
    allowInsertRows: false, allowInsertColumns: false,
    allowDeleteRows: false, allowDeleteColumns: false,
    formatRows: false, formatColumns: false,
  }, (data) => {
    const password = String(data.password ?? '');
    if (password) {
      d.showConfirmPassword((confirmed) => {
        if (confirmed === null) return; // companion Cancel: Protect Sheet stays open (probe pw4).
        if (confirmed !== password) {
          // probe pw4: the companion closes, an OK-only message box appears, Protect stays open.
          d.showMessageBox(messageText(d, 'confirmPasswordMismatch', 'Confirmation password is not identical.'), 'SpreadJS Designer', 3);
          return;
        }
        applySheetProtection(d, data, password, targetSheet);
        if (typeof (d as { closeStackedDialog?: (name: string) => void }).closeStackedDialog === 'function') (d as { closeStackedDialog: (name: string) => void }).closeStackedDialog(protectTemplate);
      });
      return;
    }
    applySheetProtection(d, data, '', targetSheet);
  });
}
function applySheetProtection(d: Designer, data: Record<string, unknown>, password: string, sheetArg?: Worksheet): void {
  const sheet = sheetArg ?? activeSheet(d);
  sheet.protect(password);
  const options = sheet.options.protectionOptions as Record<string, unknown>;
  for (const key of ['allowSelectLockedCells', 'allowSelectUnlockedCells', 'formatCells', 'allowSort', 'allowFilter',
    'allowResizeRows', 'allowResizeColumns', 'allowUsePivotTable', 'allowEditObjects', 'allowEditScenarios',
    'allowDragInsertRows', 'allowDragInsertColumns', 'allowInsertRows', 'allowInsertColumns',
    'allowDeleteRows', 'allowDeleteColumns', 'formatRows', 'formatColumns'])
    options[key] = !!data[key];
  d.invalidate();
}
/** Official "Confirm Password" companion dialog; callback receives null on cancel. */
export function showConfirmPassword(d: Designer, done: (password: string | null) => void): void {
  d.showDialog(TemplateNames.ConfirmPasswordDialogTemplate ?? 'confirmPasswordDialogTemplate', { password: '' },
    (data) => done(String(data.password ?? '')),
    (error) => { if ((error as Error)?.message === 'Cancelled') done(null); });
}
/**
 * TASK 158 (battery `unprotect_dialog`, both sides): the trial asks for a password ONLY when the
 * protection was started with one. A sheet protected without a password unprotecteds straight from
 * the tab menu — no dialog at all — which ours used to show anyway. `sheet.unprotect('')` answers
 * `true` exactly in that password-less case, so it doubles as the probe.
 */
export function unprotectSheetWithoutPrompt(sheet: Worksheet): boolean {
  try { return sheet.unprotect('') === true; } catch { return false; }
}

/** Official Unprotect Sheet dialog: prompts for the password and reports mismatches. */
export function showUnprotectSheet(d: Designer, sheetArg?: Worksheet): void {
  const sheet = sheetArg ?? activeSheet(d);
  if (unprotectSheetWithoutPrompt(sheet)) { d.invalidate(); return; }
  d.showDialog(TemplateNames.UnprotectSheetDialogTemplate ?? 'unprotectSheetDialogTemplate', { password: '' }, (data) => {
    if (sheet.unprotect(String(data.password ?? ''))) { d.invalidate(); return; }
    d.showMessageBox(messageText(d, 'wrongPassword', 'The password you supplied is not correct. Verify that the CAPS LOCK key is off and be sure to use the correct capitalization.'), 'SpreadJS Designer', 3);
  });
}
/**
 * Workbook structure protection. The interop trial exposes no ribbon entry for
 * this, so the enforcement is designer-scoped: while active the sheet tab
 * operations (insert/delete/rename/move/hide) are blocked until unprotect.
 */
export function showProtectWorkbook(d: Designer): void {
  if (d._structureProtection.protected) {
    d.showDialog('protectWorkbookDialog', { password: '', structure: true, windows: false }, (data) => {
      if (String(data.password ?? '') !== d._structureProtection.password) {
        d.showMessageBox(messageText(d, 'wrongPassword', 'The password you supplied is not correct. Verify that the CAPS LOCK key is off and be sure to use the correct capitalization.'), 'SpreadJS Designer', 3);
        return;
      }
      d._structureProtection = { protected: false, password: '' };
      d.invalidate();
    });
    return;
  }
  d.showDialog('protectWorkbookDialog', { password: '', structure: true, windows: false }, (data) => {
    d._structureProtection = { protected: data.structure !== false || data.windows === true, password: String(data.password ?? '') };
    d.invalidate();
  });
}
/* TASK 75 (trial sweep): Clear Cell Type / Clear Cell Dropdowns write the cleared
 * defaults onto every cell of the selection (`cellType: null` / `cellButtons: []`). */
export function clearSelectionCellType(d: Designer): void {
  const sheet = activeSheet(d);
  for (const range of activeRanges(sheet))
    for (let row = range.row; row < range.row + Math.max(1, range.rowCount); row++)
      for (let col = range.col; col < range.col + Math.max(1, range.colCount); col++)
        internals(sheet)._setStyleProperty(row, col, 'cellType', null);
  d.invalidate();
}
/** Gallery names of the Cell Types dropdown that map to a core cell type.
 *  TASK 135 battery (`.probe/t135/run-official-fixed2.json` keys `<cmd>.postOverlays`/`<cmd>.after.diff`):
 *  measured on the official, the whole Cell Types gallery opens the type's SETTING dialog
 *  on execute and touches no workbook cell (`after.diff` empty, `postOverlays` +1 dialog):
 *  buttonListCellType -> "ButtonList CellType", checkboxCellType -> "CheckBox CellType",
 *  checkboxListCellType -> "Checkbox List CellType", comboBoxCellType -> "ComboBox CellType",
 *  dataObjectCellType -> "DataObject CellType", diagonalCellType -> "Diagonal CellType",
 *  fileUploadCellType -> "File Upload", hyperlinkCellType -> "HyperLink CellType",
 *  radioListCellType -> "Radio List CellType", rangeTemplateCellType -> "Range Template",
 *  ribbonButtonButtonCellType -> "Button CellType";
 *  dateTimePickerCellType/monthPickerCellType/timePickerCellType/sliderCellType/colorPickerCellType/
 *  listCellType/calculatorCellType -> the shared "Format Cells" editor (cell dropdowns).
 *  OK in the setting dialog applies the type over the selection; Cancel/Escape is the official's
 *  no-op. The old TASK 93 note ("gallery applies real types" / "add-in notice") measured OUR side. */
const GALLERY_CELL_TYPE_DIALOGS: Record<string, { template: string; title: string }> = {
  buttonListCellType: { template: 'buttonListCellTypeDialogTemplate', title: 'ButtonList CellType' },
  checkboxCellType: { template: 'checkboxCellTypeDialogTemplate', title: 'CheckBox CellType' },
  checkboxListCellType: { template: 'checkboxListCellTypeDialogTemplate', title: 'Checkbox List CellType' },
  comboBoxCellType: { template: 'comboBoxCellTypeDialogTemplate', title: 'ComboBox CellType' },
  dataObjectCellType: { template: 'dataObjectCellTypeDialogTemplate', title: 'DataObject CellType' },
  diagonalCellType: { template: 'diagonalCellTypeDialogTemplate', title: 'Diagonal CellType' },
  fileUploadCellType: { template: 'fileUploadCellTypeDialogTemplate', title: 'File Upload' },
  hyperlinkCellType: { template: 'hyperlinkCellTypeDialogTemplate', title: 'HyperLink CellType' },
  radioListCellType: { template: 'radioListCellTypeDialogTemplate', title: 'Radio List CellType' },
  rangeTemplateCellType: { template: 'rangeTemplateCellTypeDialogTemplate', title: 'Range Template' },
  ribbonButtonButtonCellType: { template: 'buttonCellTypeDialogTemplate', title: 'Button CellType' },
};
const GALLERY_FORMAT_EDITOR_TYPES = new Set([
  'calculatorCellType', 'colorPickerCellType', 'dateTimePickerCellType', 'listCellType',
  'monthPickerCellType', 'sliderCellType', 'timePickerCellType',
]);
/** Cell Types class name per gallery command (the dialog OK writes this type over the selection). */
const GALLERY_CELL_TYPE_CLASS: Record<string, string> = {
  buttonListCellType: 'ButtonList', checkboxCellType: 'CheckBox', checkboxListCellType: 'CheckBoxList',
  comboBoxCellType: 'ComboBox', dataObjectCellType: 'DataObject', diagonalCellType: 'Diagonal',
  fileUploadCellType: 'FileUpload', hyperlinkCellType: 'HyperLink', radioListCellType: 'RadioButtonList',
  rangeTemplateCellType: 'RangeTemplate', ribbonButtonButtonCellType: 'Button',
};
/** Ribbon path of the Cell Types gallery (TASK 135): opens the type's setting dialog like
 *  the official; OK applies the editor's result, Cancel/Escape leaves the sheet untouched. */
export function applySelectionCellType(d: Designer, commandName: string): void {
  if (GALLERY_FORMAT_EDITOR_TYPES.has(commandName)) {
    d.showFormatCells();
    return;
  }
  const dialog = GALLERY_CELL_TYPE_DIALOGS[commandName];
  const cellTypes = cellTypesNamespace(d.gc);
  const className = GALLERY_CELL_TYPE_CLASS[commandName];
  const Ctor = className ? cellTypes[className] : undefined;
  if (!dialog || typeof Ctor !== 'function') {
    d.showMessageBox(messageText(d, 'cellEditorsAddin', `NotImplemented: {0} requires the cell editors add-in.`, [commandName]), 'SpreadJS Designer', 1);
    return;
  }
  // Prefill from the cell's current type of the same class, else from a fresh instance.
  const sheet = activeSheet(d);
  const { row, col } = topCell(sheet);
  const current = (() => {
    const si = internals(sheet) as unknown as {
      _getStyleProperty?: (row: number, col: number, prop: string) => unknown;
    };
    return typeof si._getStyleProperty === 'function'
      ? (si._getStyleProperty(row, col, 'cellType') as Record<string, unknown> | null)
      : null;
  })();
  const instance = new (Ctor as new () => Record<string, unknown>)();
  /* TASK 144: the editable settings live on the instance itself (Diagonal, DataObject,
   * RangeTemplate) or inside its `props` record (Button, CheckBox, ComboBox, the list
   * types); show every plain setting except the identity/layout keys. */
  const SETTING_SKIP = new Set(['typeName', 'props', 'sheet', 'row', 'col', 'rowCount', 'colCount', 'extra']);
  const propsOf = (v: Record<string, unknown>): Record<string, unknown> =>
    v.props && typeof v.props === 'object' ? (v.props as Record<string, unknown>) : {};
  const fields = Array.from(new Set([
    ...Object.keys(instance).filter((key) => !SETTING_SKIP.has(key) && ['string', 'number', 'boolean'].includes(typeof instance[key])),
    ...Object.keys(propsOf(instance)).filter((key) => ['string', 'number', 'boolean'].includes(typeof propsOf(instance)[key])),
  ]));
  const data: Record<string, unknown> = { dialogTitle: dialog.title, cellTypeCommand: commandName };
  for (const key of fields) {
    const same = current && current.constructor === instance.constructor;
    const fromCurrent = same ? (key in propsOf(current as Record<string, unknown>) ? propsOf(current as Record<string, unknown>)[key] : (current as Record<string, unknown>)[key]) : undefined;
    const own = key in propsOf(instance) ? propsOf(instance)[key] : instance[key];
    data[key] = same && fromCurrent !== undefined ? fromCurrent : own;
    data[key] = typeof data[key] === 'string' || typeof data[key] === 'number' ? data[key] : String(data[key] ?? '');
  }
  d.showDialog(dialog.template, data, (submit: Record<string, unknown>) => {
    const next = new (Ctor as new () => Record<string, unknown>)();
    for (const key of fields) {
      const raw = (submit as Record<string, unknown>)[key];
      if (raw === undefined || raw === '') continue;
      const target: Record<string, unknown> =
        key in propsOf(next) ? propsOf(next) : (next as Record<string, unknown>);
      const previous = target[key];
      target[key] = typeof previous === 'number' ? Number(raw) : typeof previous === 'boolean' ? raw === true || raw === 'true' : raw;
    }
    for (const range of activeRanges(sheet))
      for (let r = range.row; r < range.row + Math.max(1, range.rowCount); r++)
        for (let c = range.col; c < range.col + Math.max(1, range.colCount); c++)
          internals(sheet)._setStyleProperty(r, c, 'cellType', next);
    d.invalidate();
  });
}
export function clearSelectionCellDropdown(d: Designer): void {
  const sheet = activeSheet(d);
  for (const range of activeRanges(sheet))
    for (let row = range.row; row < range.row + Math.max(1, range.rowCount); row++)
      for (let col = range.col; col < range.col + Math.max(1, range.colCount); col++)
        internals(sheet)._setStyleProperty(row, col, 'cellButtons', []);
  d.invalidate();
}
/** Toggle the workbook-level Focus Cell highlight (active row/column tint). */
export function toggleFocusCell(d: Designer): void {  const focus = (d.getWorkbook().options.focusCell ?? {}) as { enabled?: boolean; color?: string; opacity?: number };
  // Trial (TASK 75 probe): enabling serialises the default green colour explicitly.
  const next = { ...focus, enabled: !focus.enabled };
  if (next.enabled && next.color === undefined) next.color = '#00b050';
  d.getWorkbook().options.focusCell = next;
  d._focusCell = !!next.enabled;
  d.invalidate();
}
/** Set the Focus Cell tint colour (implies enabling the highlight). */
export function applyFocusCellColor(d: Designer, color: string): void {
  const focus = (d.getWorkbook().options.focusCell ?? {}) as { enabled?: boolean; color?: string; opacity?: number };
  d.getWorkbook().options.focusCell = { ...focus, enabled: true, color };
  d._focusCell = true;
  d.invalidate();
}
export function zoomToSelection(d: Designer): void {
  const sheet = activeSheet(d);
  const range = activeRanges(sheet)[0];
  if (!range) return;
  let width = 0, height = 0;
  for (let c = range.col; c < range.col + Math.max(1, range.colCount); c++) width += sheet.getColumnWidth(c) ?? 0;
  for (let r = range.row; r < range.row + Math.max(1, range.rowCount); r++) height += sheet.getRowHeight(r) ?? 0;
  if (width <= 0 || height <= 0) return;
  // Trial (TASK 75 r3, four-viewport probe): fit the whole selection into the viewport
  // plus headers: z = min((vw+40)/(W+40), (vh+20)/(H+20)), clamped to [0.1, 4].
  // `vw`/`vh` are the viewport rects *without* the row-/column-header strips; the
  // constants 40/20 add the header strips back (both sides' header sizes).
  let vw = sheet.getViewportWidth(1), vh = sheet.getViewportHeight(1);
  if (!(vw > 0) || !(vh > 0)) {
    // Narrow/headless hosts can report non-positive rects; fall back to the raw canvas
    // rect (which already includes the header strips the constants below would add).
    const view = internals(sheet)._view?.();
    if (view?.viewWidth && view.viewWidth > 0) vw = view.viewWidth - (view.headerWidth ?? 0);
    if (view?.viewHeight && view.viewHeight > 0) vh = view.viewHeight - (view.headerHeight ?? 0);
    if (!(vw > 0) || !(vh > 0)) return;
  }
  const zoom = Math.min((vw + 40) / (width + 40), (vh + 20) / (height + 20));
  // Trial (TASK 75 r4): the fitted factor is kept at 12 significant digits (its JSON shows
  // 3.76829268293 for a 2x2 selection, not the full double).
  sheet.zoom(Number(Math.min(4, Math.max(0.1, zoom)).toPrecision(12)));
  // The trial also scrolls the selection to the viewport origin (leftCell/topCell = selection start).
  sheet.showCell(range.row, range.col, 0, 0);
}
export function showMoveOrCopySheet(d: Designer, sheetArg?: Worksheet): void {
  if (!d.ensureStructureEditable()) return;
  const workbook = d.getWorkbook();
  /* TASK 157 item 2 (`.probe/t157/k69-tabs-full.mjs`, 19.2.5 trial): a Move-or-Copy (move as well
   * as copy) wipes the workbook undo stack — a `renameSheet` recorded before it is gone. */
  const commit = (): void => { workbook.undoManager().clear(); d.invalidate(); };
  // TASK 110: the dialog moves/copies the sheet whose TAB opened the menu (the trial targets the
  // clicked tab, not the active sheet), and its "Before sheet" combo pre-selects the FIRST option
  // of the list (measured: moving a middle tab with the untouched combo lands before sheet 0).
  const sheet = sheetArg ?? workbook.getActiveSheet();
  // TASK 157 (`.probe/t157/k3a-tabs2.json`, Move or Copy over Base/Calc/Tail with Tail hidden):
  // the trial's "Before sheet" list offers the VISIBLE sheets only — a hidden sheet is not a drop
  // target — followed by "(move to end)".
  const names = workbook.sheets.filter((candidate) => candidate.visible()).map((candidate) => candidate.name());
  d.showDialog('moveOrCopySheetDialog', { names, before: names[0], copy: false }, (data) => {
    const source = workbook.getSheetIndex(sheet.name());
    let target = data.before === '(move to end)' ? workbook.getSheetCount() : workbook.getSheetIndex(String(data.before));
    if (target < 0 || source < 0) return;
    if (data.copy) {
      let suffix = 2;
      while (workbook.getSheetFromName(`${sheet.name()} (${suffix})`)) suffix++;
      const name = `${sheet.name()} (${suffix})`;
      const copy = new d.gc.Spread.Sheets.Worksheet(name);
      copy.fromJSON(sheet.toJSON());
      copy.name(name);
      workbook.addSheet(target, copy);
      workbook.setActiveSheetIndex(target);
    } else if (target !== source && target !== source + 1) {
      workbook.removeSheet(source);
      if (target > source) target--;
      workbook.addSheet(target, sheet);
      workbook.setActiveSheetIndex(target);
    }
    commit();
  });
}

export function showUnhideSheet(d: Designer): void {
  if (!d.ensureStructureEditable()) return;
  const workbook = d.getWorkbook();
  const names = workbook.sheets.filter((sheet) => !sheet.visible()).map((sheet) => sheet.name());
  if (!names.length) return;
  d.showDialog(TemplateNames.UnhideSheetTemplate, { names, selected: [names[0]] }, (data) => {
    let lastRevealed: Worksheet | undefined;
    for (const name of data.selected as string[]) {
      const sheet = workbook.sheets.find((candidate) => candidate.name() === name);
      if (sheet && !sheet.visible()) { sheet.visible(true); lastRevealed = sheet; }
    }
    // TASK 110 (trial): after OK the workbook jumps to the sheet it just revealed.
    if (lastRevealed) workbook.setActiveSheetIndex(workbook.sheets.indexOf(lastRevealed));
    /* TASK 157 item 2 (k69/k70): like Hide, the Unhide dialog's OK clears the workbook history. */
    workbook.undoManager().clear();
    d.invalidate();
  });
}

export function showDimensionDialog(d: Designer, axis: 'row' | 'column'): void {
  const sheet = activeSheet(d);
  const range = activeRanges(sheet)[0];
  const index = Math.max(0, axis === 'row' ? range.row : range.col);
  const size = axis === 'row' ? sheet.getRowHeight(index) : sheet.getColumnWidth(index);
  const template = axis === 'row' ? TemplateNames.RowHeightDialogTemplate : TemplateNames.ColumnWidthDialogTemplate;
  d.showDialog(template, { size }, (data) => {
    const value = Number(data.size);
    if (String(data.size).trim() && Number.isFinite(value) && value >= 0) d.runUndoable('setDimensionSize', { axis, value });
  }, undefined, (data) => {
    /* TASK 149 (ex/rowcol rh-neg/rh-abc/rh-empty, colwidth cw-abc, official): invalid input keeps
     * the dialog open and shows the trial's message box (title 'SpreadJS Designer', OK only). */
    const value = Number(data.size);
    if (!String(data.size).trim() || !Number.isFinite(value) || value < 0) {
      d.showMessageBox(messageText(d, 'dimensionValueInvalid', 'The value must be a number or dynamic size (number with star like 3*).'), 'SpreadJS Designer', 1);
      return false;
    }
    return true;
  });
}
/**
 * TASK 68: the trial's `defaultRowHeight` / `defaultColumnWidth` commands open the
 * small "Standard Height" / "Standard Width" dialog; OK writes the sheet default
 * through the public `setRowHeight(-1)` / `setColumnWidth(-1)` API.
 */
export function showDefaultDimensionDialog(d: Designer, axis: 'row' | 'column'): void {
  const sheet = activeSheet(d);
  const size = axis === 'row' ? internals(sheet).getDefaultRowHeight() : Number(sheet.defaults?.colWidth ?? 90);
  const template = axis === 'row'
    ? TemplateNames.DefaultRowHeightDialogTemplate ?? 'defaultRowHeightDialogTemplate'
    : TemplateNames.DefaultColumnWidthDialogTemplate ?? 'defaultColumnWidthDialogTemplate';
  d.showDialog(template, { size }, (data) => {
    const value = Number(data.size);
    if (!String(data.size).trim() || !Number.isFinite(value) || value <= 0) return;
    d.runUndoable('setDefaultDimensionSize', { axis, value });
  });
}
/**
 * Opens the Spread Settings dialog. Every ribbon button of the group opens the
 * same window, each on its own tab (observed in the trial), and like the trial
 * nothing reaches the workbook until OK.
 */
export function showSettings(d: Designer, command: string): void {
  const workbook = d.getWorkbook();
  const inputMask = d.gc.Spread.Sheets.InputMask;
  const patterns: { name: string; pattern: string }[] = (inputMask?.getNamedPatterns?.() ?? []).map((entry) => ({ name: String(entry.name), pattern: String(entry.pattern ?? '') }));
  d._settingsBefore = readSettings(workbookSettingsOwner(workbook), spreadSettingTabs);
  d.showDialog(TemplateNames.SpreadSettingDialogTemplate ?? 'spreadSettingDialogTemplate', {
    kind: 'spread',
    command,
    tabOption: settingsTabForCommand[command] ?? 'general',
    values: { ...d._settingsBefore },
    customLists: userCustomLists(workbook).map((items) => [...items]),
    patterns,
  }, (data) => {
    applySettings(workbookSettingsOwner(workbook), d._settingsBefore ?? {}, (data.values ?? {}) as Record<string, SettingValue>);
    d._settingsBefore = null;
    // Custom lists and named patterns are workbook-wide settings too, so the
    // trial's OK button commits them together with the options.
    if (Array.isArray(data.customLists)) workbook.options.customList = (data.customLists as string[][]).map((items) => [...items]);
    for (const edit of namedPatternEdits(patterns, (data.patterns ?? patterns) as { name: string; pattern: string }[])) {
      inputMask?.namedPattern?.(edit.name, edit.pattern);
    }
    d.invalidate();
  });
}
/** Opens the Sheet Settings dialog for the active sheet. */
export function showSheetSettings(d: Designer, command: string): void {
  const sheet = activeSheet(d);
  d._settingsBefore = readSettings(worksheetSettingsOwner(sheet), sheetSettingTabs);
  d.showDialog(TemplateNames.SheetSettingDialogTemplate ?? 'sheetSettingDialogTemplate', {
    kind: 'sheet',
    command,
    tabOption: settingsTabForCommand[command] ?? 'general',
    values: { ...d._settingsBefore },
  }, (data) => {
    applySettings(worksheetSettingsOwner(sheet), d._settingsBefore ?? {}, (data.values ?? {}) as Record<string, SettingValue>);
    d._settingsBefore = null;
    d.invalidate();
  });
}
/** `Manage Icons` on the General tab: the workbook's built-in file icons. */
export function showBuiltInFileIcons(d: Designer): void {
  const workbook = d.getWorkbook();
  const icons = { ...((workbook.options?.builtInFileIcons ?? {}) as Record<string, string>) };
  d.showDialog(TemplateNames.BuiltInFileIconsDialogTemplate ?? 'BuiltInFileIconsDialogTemplate', { icons }, (data) => {
    workbook.options.builtInFileIcons = { ...((data.icons ?? {}) as Record<string, string>) };
    d.invalidate();
  });
}
/** `Manage Style`: the sheet-tab state styles of the workbook. */
export function showTabStyleSettings(d: Designer): void {
  const workbook = d.getWorkbook();
  const styles = { ...((workbook.options?.defaultSheetTabStyles ?? {}) as Record<string, unknown>) };
  d.showDialog(TemplateNames.TabStyleSettingDialogTemplate ?? 'TabStyleSettingDialogTemplate', { styles }, (data) => {
    workbook.options.defaultSheetTabStyles = { ...((data.styles ?? {}) as Record<string, unknown>) };
    d.invalidate();
  });
}
/** Format Comment... dialog for the legacy comment at the active cell. */
export function showFormatComment(d: Designer): void {
  const sheet = activeSheet(d);
  const { row, col } = topCell(sheet);
  const existing = sheet.comments.get(row, col);
  d.showDialog(TemplateNames.FormatCommentDialogTemplate ?? 'formatCommentDialogTemplate', { text: existing?.text() ?? '', author: 'Author' }, (data) => {
    sheet.comments.add(row, col, String(data.text ?? ''));
    d.invalidate();
  });
}
/** Sheet Background: opens the native file picker and stores the image URL. */
export function pickWorksheetBackground(d: Designer): void {
  const sheet = activeSheet(d);
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = 'image/*';
  input.style.display = 'none';
  input.addEventListener('change', () => {
    const file = input.files?.[0];
    input.remove();
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const option = internals(sheet).getBackgroundImageInfo().option;
      sheet.backgroundImage(String(reader.result ?? ''), { layout: option.layout, paintOrder: option.paintOrder });
      d.invalidate();
    };
    reader.readAsDataURL(file);
  });
  document.body.appendChild(input);
  input.click();
}

/** Returns false (and explains why) while structure protection blocks sheet lifecycle edits. */
export function ensureStructureEditable(d: Designer): boolean {
  if (!d._structureProtection?.protected) return true;
  d.showMessageBox(messageText(d, 'structureProtected', 'The workbook structure is protected. Unprotect the workbook to add, delete, rename, move or hide sheets.'), 'SpreadJS Designer', 2);
  return false;
}
/**
 * TASK 110 (trial): committing an invalid name in the core's inline sheet-tab editor closes the
 * editor and the Designer shows a "SpreadJS Designer" alert. The core renderer reports the failed
 * commit through the `tabRenameError` hook set here (the core itself has no dialog UI).
 */
/**
 * TASK 158 (battery `protect_locked`): typing into a locked cell of a protected sheet answers
 * with the trial's box — "The cell or chart you're trying to change is on a protected sheet. To
 * make a change, unprotect the sheet." (title "SpreadJS Designer", OK only). The core blocks the
 * edit itself and only announces it, so the text/resources stay on the Designer side.
 */
export function installProtectedCellAlert(d: Designer): void {
  // TASK 158 (battery `protect_locked`, v6 re-run): the hook is consulted by the core at the
  // moment of the blocked edit; installing it once at bind time misses sheets whose view appears
  // later (addSheet/rename), so it is installed on the current sheet AND announced through the
  // workbook for the core to re-consult per view.
  const view = internals(d.getWorkbook().getActiveSheet())._view?.() as { protectedCellAlert?: () => void } | undefined;
  const alert = (): void => {
    d.showMessageBox(messageText(d, 'protectedSheetEdit', "The cell or chart you're trying to change is on a protected sheet. To make a change, unprotect the sheet."), 'SpreadJS Designer', 2);
  };
  if (view) view.protectedCellAlert = alert;
  const workbook = d.getWorkbook() as unknown as { _hooks?: { protectedCellAlert?: () => void; workbookReloaded?: () => void } };
  (workbook._hooks ??= {}).protectedCellAlert = alert;
  // TASK 160: an app-driven `wb.fromJSON` replaces the sheets (and silently abandons an open
  // cell editor — interaction._abandonEditing); the trial refreshes its chrome right away, so
  // the Designer re-renders when the core announces the reload through this hook.
  (workbook._hooks ??= {}).workbookReloaded = (): void => { d.invalidate(); };
}

export function installTabRenameAlert(d: Designer): void {
  const view = internals(d.getWorkbook().getActiveSheet())._view?.() as { tabRenameError?: (error: Error) => void } | undefined;
  if (!view) return;
  view.tabRenameError = (error: Error): void => {
    const taken = (error?.message || '').indexOf('already exists') >= 0;
    const text = taken
      ? messageText(d, 'sheetNameTaken', 'That name is already taken. Try a different one.')
      : messageText(d, 'sheetNameInvalidChars', 'The sheet name can not be blank or contains these characters : *, :, [, ], ?, \\, /');
    d.showMessageBox(text, 'SpreadJS Designer', 3);
  };
}
