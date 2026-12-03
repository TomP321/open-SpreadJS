/* Command state of the Designer: reads the active sheet/style/printInfo back
 * into the `CommandState` the ribbon controls render (checked/value/color/
 * text/enabled/visible), plus the format-category and margin/paper helpers
 * shared with the Format Cells dialog opener. */
import type { DesignerApi as Designer } from "./designer-api.ts";
import type { CommandState, ICommand } from "./types.ts";
import type { Worksheet } from "./core-internals.ts";
import {
  internals,
  printInfoInternals,
  printInfoOf,
} from "./core-internals.ts";
import {
  activeSheet,
  commandEnabled,
  currentStyle,
  topCell,
} from "./commands/actions.ts";
import { pivotCommandState } from "./pivot-designer.ts";
import { applySelection, isDefinedNameToken, parseNameBoxEntry, resolveReference } from "./dialogs/GoToDialogs.tsx";
import { definedNames, validDefinedName } from "./defined-names.ts";
import { contextualCommandState } from "./contextual-actions.ts";
import { selectedShapes as insertSelectedShapes } from "./commands/insert.ts";
import { fitPagesLabel, MARGIN_PRESETS, PAPER_ITEMS } from "./page-setup.ts";
import { resolveText, localizedText } from "./resolve.ts";

/** The margin preset matching the sheet's print margins ('Custom' if none). */
export function currentMarginPreset(sheet: Worksheet): string {
  const margin = printInfoInternals(printInfoOf(sheet))._marginEffective();
  for (const [name, preset] of Object.entries(MARGIN_PRESETS))
    if (
      Object.entries(preset).every(
        ([key, value]) => Math.abs(Number(margin[key]) - Number(value)) < 0.5,
      )
    )
      return name;
  return "Custom";
}
/** The paper display name from the sheet's printInfo ('Custom' if unknown). */
export function currentPaperName(sheet: Worksheet): string {
  return (
    PAPER_ITEMS.find(
      (item) => Number(printInfoOf(sheet).paperSize().kind()) === item.kind,
    )?.text ?? "Custom"
  );
}

export function categoryForFormat(format: string): string {
  const f = format.toLowerCase();
  if (f.includes("%")) return "Percentage";
  if (f.includes("$")) return f.includes("_") ? "Accounting" : "Currency";
  if (/[ymdhs]/.test(f))
    return f.includes("h") || f.includes("s") ? "Time" : "Date";
  if (f.includes("e+") || f.includes("e-")) return "Scientific";
  if (f.includes("/")) return "Fraction";
  if (f === "@") return "Text";
  return "Number";
}

/** Split a CSS `padding` shorthand into the four dialog fields. */
export function paddingFields(value: string): Record<string, number> {
  const [top = 0, right = top, bottom = top, left = right] = value
    .split(/\s+/)
    .map(Number);
  return {
    paddingTop: top,
    paddingRight: right,
    paddingBottom: bottom,
    paddingLeft: left,
  };
}

export function computeCommandState(
  d: Designer,
  commandName: string,
): CommandState {
  const command = d.getCommand(commandName) as ICommand | undefined;
  const state: CommandState = {
    enabled: commandEnabled(d, commandName),
    visible: true,
  };
  // PivotTable commands keep their state with the pivot module (TASK 47).
  const pivotState = pivotCommandState(d, commandName);
  if (pivotState) Object.assign(state, pivotState);
  // Table/Chart/Sparkline contextual controls read their state from the model (TASK 74).
  const contextualState = contextualCommandState(d, commandName);
  if (contextualState) Object.assign(state, contextualState);
  if (
    command?.getState &&
    !(command.getState as { _opensheetsDefault?: boolean })._opensheetsDefault
  ) {
    // TASK 135: the default `getState` the Designer attaches mirrors `getCommandState`
    // (official registry shape); it must not recurse into itself. User-provided
    // getState hooks always run.
    try {
      const custom = command.getState(d) ?? {};
      Object.assign(state, custom);
    } catch {
      /* user state should not break the ribbon */
    }
  }
  const sheet = activeSheet(d);
  const style = currentStyle(d);
  // A general/empty format serialises as an object formatter with no pattern (the ribbon's
  // "General" write leaves `formatter: {}`), which `String()` would render as
  // "[object Object]" and wrongly un-check the General gallery item. Read the pattern back.
  const rawFormat = style.formatter;
  const format =
    rawFormat && typeof rawFormat === "object"
      ? String((rawFormat as { formatString?: () => string }).formatString?.() ?? "").trim() || "General"
      : String(rawFormat ?? "General");
  const span = internals(sheet).getSpan(topCell(sheet).row, topCell(sheet).col);
  const hasBackground = !!sheet.backgroundImage();
  switch (commandName) {
    case "fontFamily":
      state.value = style.fontFamily ?? "Calibri";
      break;
    case "fontSize": {
      const raw = String(style.fontSize ?? "");
      const numeric = Number.parseFloat(raw) || 11;
      state.value = raw.endsWith("px")
        ? Math.round(numeric * 0.75 * 100) / 100
        : numeric;
      // TASK 135 battery: the official fontSize getState answers checked=true
      // (and no `value`, stripped at the registry mirror).
      state.checked = true;
      break;
    }
    case "fontWeight":
      state.checked = /bold|[6-9]00/.test(String(style.fontWeight ?? ""));
      break;
    case "fontItalic":
      state.checked = /italic|oblique/.test(String(style.fontStyle ?? ""));
      break;
    // TASK 90: `textDecoration` is the numeric TextDecorationType mask (underline 1, lineThrough
    // 2, overline 4, doubleUnderline 8, accounting 16/32) — the string test these cases used never
    // matched a number, so the ribbon checkboxes stayed unchecked and their click wrote the wrong
    // next state.
    case "fontUnderline":
      state.checked =
        (Number(style.textDecoration ?? 0) & 1) !== 0 &&
        (Number(style.textDecoration ?? 0) & 8) === 0;
      break;
    case "fontDoubleUnderline":
      state.checked = (Number(style.textDecoration ?? 0) & 8) !== 0;
      break;
    case "wrapText":
      state.checked = !!style.wordWrap;
      break;
    case "topAlign":
      state.checked = Number(style.vAlign ?? 0) === 0;
      break;
    case "middleAlign":
      state.checked = Number(style.vAlign) === 1;
      break;
    case "bottomAlign":
      state.checked = Number(style.vAlign) === 2;
      break;
    case "leftAlign":
      state.checked = Number(style.hAlign) === 0;
      break;
    case "centerAlign":
      state.checked = Number(style.hAlign) === 1;
      break;
    case "rightAlign":
      state.checked = Number(style.hAlign) === 2;
      break;
    case "ribbonNumberFormat":
      state.value = format === "General" || !format ? "General" : format;
      state.text = localizedText(
        d.resources,
        format === "General" || !format ? "General" : categoryForFormat(format),
        "ribbon.home",
      );
      // TASK 135 battery: checked=true in the official getState (no `value` — the
      // registry mirror strips it; the combo display keeps the internal state).
      state.checked = true;
      break;
    case "backColor":
      state.color = (style.backColor as string | undefined) ?? "transparent";
      // TASK 135 battery: the official color-picker buttons report checked=true.
      state.checked = true;
      break;
    case "foreColor":
      state.color = (style.foreColor as string | undefined) ?? "#000000";
      state.checked = true;
      break;
    case "formatPainter":
      state.checked = !!d._formatPainterStyle;
      break;
    case "mergeCenterButton":
    case "mergeCenter":
      state.checked = !!span;
      break;
    case "undo":
      state.enabled = d.getWorkbook().undoManager().canUndo();
      break;
    case "redo":
      state.enabled = d.getWorkbook().undoManager().canRedo();
      break;
    case "undoList":
    case "redoList":
      /* TASK 135 battery: the official answers enabled+checked TRUE for the two Undo/Redo
       * dropdown containers even with empty stacks (only the main `undo`/`redo` buttons
       * reflect the stack). */
      state.enabled = true;
      state.checked = true;
      break;
    case "showHideRowHeader":
      state.checked = sheet.options.rowHeaderVisible !== false;
      break;
    case "showHideColumnHeader":
      state.checked = sheet.options.colHeaderVisible !== false;
      break;
    case "showHideVGridLine":
      state.checked = !!sheet.options.gridline.showVerticalGridline;
      break;
    case "showHideHGridLine":
      state.checked = !!sheet.options.gridline.showHorizontalGridline;
      break;
    case "showHideTabStrip":
      state.checked = d.getWorkbook().options.tabStripVisible !== false;
      break;
    case "showHideNewTab":
      state.checked = d.getWorkbook().options.newTabVisible !== false;
      break;
    case "showFormulas":
      state.checked = !!sheet.options.showFormulas;
      break;
    case "pageLayoutViewGridlines":
      state.checked = !!sheet.options.gridline.showVerticalGridline;
      break;
    case "pageLayoutPrintGridlines":
      state.checked = !!sheet.printInfo().showGridLine();
      break;
    case "pageLayoutViewHeadings":
      state.checked =
        sheet.options.rowHeaderVisible !== false &&
        sheet.options.colHeaderVisible !== false;
      break;
    // Official: with inherit (0) the headings print, so the checkbox starts checked; only an explicit hide (1) unchecks it.
    case "pageLayoutPrintHeadings":
      state.checked =
        Number(sheet.printInfo().showRowHeader()) !== 1 &&
        Number(sheet.printInfo().showColumnHeader()) !== 1;
      break;
    case "printLineVisible":
      state.checked = sheet.isPrintLineVisible();
      break;
    case "orientationPortrait":
      state.checked = Number(sheet.printInfo().orientation()) !== 2;
      break;
    case "orientationLandscape":
      state.checked = Number(sheet.printInfo().orientation()) === 2;
      break;
    case "marginSelector":
    case "marginNormal":
    case "marginWide":
    case "marginNarrow":
      state.checked =
        currentMarginPreset(sheet) === commandName.slice("margin".length);
      break;
    case "paperKindSelector":
      state.text = localizedText(
        d.resources,
        currentPaperName(sheet),
        "ribbon.papers",
      );
      break;
    case "paperLetter":
    case "paperLegal":
    case "paperA4":
    case "paperA3": {
      const kind = PAPER_ITEMS.find(
        (item) => item.text === commandName.slice("paper".length),
      )?.kind;
      state.checked =
        kind !== undefined &&
        Number(sheet.printInfo().paperSize().kind()) === kind;
      break;
    }
    // TASK 110 (measured on the trial): with NO worksheet background the two checkboxes are
    // greyed out and "Repeat" is shown CHECKED; "Over Content" stays unchecked. Once a
    // background exists both follow the model's layout / paintOrder options, and the main
    // button swaps to "Delete Background" (trial command `deleteWorksheetBackground`).
    case "worksheetBackgroundRepeat":
      state.checked = !hasBackground
        ? true
        : internals(sheet).getBackgroundImageInfo().option.layout === "repeat";
      /* TASK 135 battery: the official getState answers enabled=true for the two
       * Background checkboxes even without a background — yet its DOM shows them greyed
       * (measured: `...-check-box-disable` + aria-disabled=true on the element). So the
       * official disables them OUTSIDE getState; `uiDisabled` carries that for our
       * renderer while `enabled` matches the public getState contract. */
      state.enabled = true;
      state.uiDisabled = !hasBackground;
      break;
    case "worksheetBackgroundOverContent":
      state.checked =
        hasBackground &&
        internals(sheet).getBackgroundImageInfo().option.paintOrder ===
          "over-content";
      state.enabled = true;
      state.uiDisabled = !hasBackground;
      break;
    case "worksheetBackground":
      state.visible = !hasBackground;
      break;
    case "deleteWorksheetBackground":
      state.visible = hasBackground;
      break;
    case "fitPageWidth":
      state.value = fitPagesLabel(sheet.printInfo().fitPagesWide());
      // TASK 135 battery: the three Scale-to-Fit controls report checked=true in the
      // official getState (and NO `value` — the registry mirror strips it; the ribbon
      // keeps showing the label through the internal state).
      state.checked = true;
      break;
    case "fitPageTall":
      state.value = fitPagesLabel(sheet.printInfo().fitPagesTall());
      state.checked = true;
      break;
    case "fitPageScale":
      state.value = Math.round(sheet.printInfo().zoomFactor() * 100);
      // Official preState checked=true; a bare execute with a non-numeric payload
      // invalidates the combo and it answers false afterwards (see actions.ts).
      state.checked = !d._fitScaleDirty;
      break;
    case "calculationOptionAutomatic":
      state.checked = d.calculationMode === "automatic";
      break;
    case "calculationOptionPartial":
      state.checked = d.calculationMode === "partial";
      break;
    case "calculationOptionManual":
      state.checked = d.calculationMode === "manual";
      break;
    case "setFilterData":
      state.checked = !!sheet.rowFilter();
      break;
    case "reapplyFilter":
    case "reapplyFilterData":
      state.enabled = !!sheet.rowFilter();
      break;
    case "selectionPaneButton":
      state.checked = d._selectionPaneOpen;
      state.enabled = !sheet.options.isProtected;
      break;
    /* ---- TASK 135 battery: command-state contracts measured on the official ---- */
    case "angleCounterclockwise":
    case "angleClockwise":
    case "verticalText":
    case "rotateTextUp":
    case "rotateTextDown":
      // After any rotate execute the official reads checked=true (the selection text is
      // no longer horizontal); with the default style all five read false.
      state.checked =
        style.isVerticalText === true || Number(style.textOrientation ?? 0) !== 0;
      break;
    case "formatGeneral":
      state.checked = format === "General" || !format;
      break;
    case "numberFormat":
      state.checked = format === "0.00";
      break;
    case "currencyFormat":
      state.checked = format === "[$$-409]#,##0.00";
      break;
    case "accountingFormat":
      state.checked = format.startsWith("_([$$-409]");
      break;
    case "shortDateFormat":
    case "longDateformat":
      // TASK 135 battery (postState.checked): the official reports these quick date buttons
      // UNCHECKED (checked=false) both before and immediately after applying m/d/yyyy — its
      // getState for them does not reflect the cell's formatter. So answer checked=false
      // explicitly (matching the official) instead of the formatter-based check.
      state.checked = false;
      break;
    case "timeFormat":
      state.checked = format.startsWith("[$-409]h:mm:ss");
      break;
    case "percentageFormat":
      state.checked = format === "0.00%";
      break;
    case "fractionFormat":
      state.checked = format === "# ?/?";
      break;
    case "scientificFormat":
      state.checked = format === "0.00E+00";
      break;
    case "textFormat":
      state.checked = format === "@";
      break;
    // Formula-category dropdown parents and the gallery containers read checked=true
    // in the official registry (formulaFinancial/formulaDateTime have no getState).
    case "logicalFormula":
    case "formulaText":
    case "formulaLookupReference":
    case "formulaMathTrig":
    case "moreFunctions":
    case "formatTableListContent":
    case "namedCellTemplatesListContent":
    case "focusCellColorPicker":
      state.checked = true;
      break;
    /* TASK 135 battery v8 (cellStylesListContent.preState.checked / postState.checked): the
     * both-sides battery re-measured this gallery container as checked=TRUE on the official
     * (the earlier v7 "false" probe did not reproduce), matching formatTableListContent. */
    case "cellStylesListContent":
      state.checked = true;
      break;
    case "templateDesignMode":
      state.checked = !!d._templateDesignChecked;
      break;
    case "showScenarioPanel":
      state.checked = !!d._scenarioPanelOpen;
      break;
    case "autoGenerateLabel":
      state.checked = !!d._autoGenerateLabel;
      break;
    case "shapeGroup":
      state.enabled = d.selectedShapeCount() >= 2;
      break;
    case "shapeUnGroup":
      state.enabled = insertSelectedShapes(d).some(
        (shape) => String(shape.shapeType?.()) === "3" || !!shape.groupId?.(),
      );
      break;
    case "changeShape":
    case "shapeRotate":
    case "shapeAlign":
    case "shapeSize":
    case "shapeAltText":
    case "shapeFormatPane":
    case "shapeStyle1":
    case "shapeStyle2":
    case "shapeStyle3":
    case "shapeStyle4":
    case "shapeStyle5":
    case "shapeStyle6":
    case "shapeStyle7":
      state.enabled = d.hasSelectedShapes();
      break;
    case "showThreadedComments":
    case "ShowThreadedComments":
      state.checked = d._showComments;
      break;
    case "focusCell":
    case "focusCellMenuItem":
      state.checked = !!(
        d.getWorkbook().options.focusCell as { enabled?: boolean } | undefined
      )?.enabled;
      break;
    case "focusCellShowAutoHighlight":
      /* TASK 135 battery: the official ribbon state starts UNCHECKED and the execute
       * flips it (pre false → post true). Our internal highlight flag is the inverse
       * polarity of that menu flag (internally ON by default for rendering parity),
       * so the state mirrors the negation; clicking still toggles both together. */
      state.checked = !d._focusAutoHighlight;
      break;
    case "showFormulaEditorPanel":
      state.checked = d._formulaEditorOpen;
      break;
    case "zoomDefault":
      state.value = Math.round((sheet.zoom?.() ?? 1) * 100);
      break;
    case "cellFormatProtectSheet":
      state.visible = !sheet.options.isProtected;
      break;
    case "unProtectSheet":
      state.visible = !!sheet.options.isProtected;
      state.enabled = true;
      break;
    // The trial shows exactly one of Lock/Unlock Cells depending on the current cell's locked
    // state (locked is inherited-true unless explicitly unlocked) — TASK 51, cellsFormat dropdown.
    case "lockCells":
      state.visible = style.locked === false;
      break;
    case "unLockCells":
      state.visible = style.locked !== false;
      break;
    case "unfreezePanes":
      state.enabled = true;
      break;
    // The trial keeps Unmerge Cells enabled even without a merged selection (TASK 51 crop
    // .probe/t51/out/official/menu-Home__ribbon.mergeCenter.png).
    default:
      break;
  }
  if (["DeleteThreadedComment"].includes(commandName)) {
    const p = topCell(sheet);
    state.enabled = !!sheet.threadedComments.get(p.row, p.col);
  }
  if (["PreviousThreadedComment", "NextThreadedComment"].includes(commandName))
    state.enabled = sheet.threadedComments.size() > 0;
  if (state.text === undefined) {
    const text = command?.text;
    if (text) state.text = text;
  }
  return state;
}

/**
 * Command Palette candidates: every command with a human-readable title, optionally
 * fuzzy-filtered by `query` (substring matches rank before subsequence matches).
 */
export function searchDesignerCommands(
  d: Designer,
  query: string,
  limit = 8,
): { name: string; title: string; iconClass?: string }[] {
  const map = d.getCommand() as Record<string, ICommand> | undefined;
  const q = query.trim().toLowerCase();
  const matches: {
    name: string;
    title: string;
    iconClass?: string;
    score: number;
  }[] = [];
  for (const [name, spec] of Object.entries(map ?? {})) {
    if (!spec || name.startsWith("__") || /Group$/.test(name)) continue;
    const raw = spec.title ?? spec.text;
    if (!raw) continue;
    const title = resolveText(raw, d.resources);
    if (
      !title ||
      title.length > 60 ||
      /[$]{/.test(title) ||
      /^(ribbon|gc)\./i.test(title)
    )
      continue;
    const lower = title.toLowerCase();
    let score = -1;
    if (!q) score = 0;
    else if (lower.includes(q)) score = 2;
    else if (bestFuzzyRun(lower, q) >= Math.min(3, q.length)) score = 1;
    if (score < 0) continue;
    matches.push({ name, title, iconClass: spec.iconClass, score });
  }
  matches.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
  return matches.slice(0, limit).map(({ score: _score, ...item }) => item);
}

/**
 * Length of the longest contiguous run of query characters inside title during a
 * greedy subsequence match; 0 when query is not a subsequence at all. Filters obvious
 * noise out of Command Palette fuzzy search.
 */
function bestFuzzyRun(title: string, query: string): number {
  let qi = 0;
  let best = 0;
  let run = 0;
  let previous = -2;
  for (let i = 0; i < title.length && qi < query.length; i++) {
    if (title[i] !== query[qi]) continue;
    run = i === previous + 1 ? run + 1 : 1;
    previous = i;
    if (run > best) best = run;
    qi++;
  }
  return qi === query.length ? best : 0;
}

/** Formula-bar / status-bar snapshot of the active cell (reference, formula, value, undo state). */
export function getDesignerSelectionInfo(d: Designer): {
  reference: string;
  formula: string;
  value: unknown;
  canUndo: boolean;
  canRedo: boolean;
} {
  const sheet = activeSheet(d);
  const { row, col } = topCell(sheet);
  const ref = `${columnName(col)}${row + 1}`;
  return {
    reference: ref,
    formula: sheet.getFormula(row, col) ?? "",
    value: sheet.getValue(row, col),
    canUndo: d.getWorkbook().undoManager().canUndo(),
    canRedo: d.getWorkbook().undoManager().canRedo(),
  };
}

/**
 * Commits a name-box entry as the new selection; false when it resolves to nothing.
 * TASK 147 (official battery): the trial accepts plain references (`B7`), ranges
 * (`A1:C5`), CROSS-SHEET references (`Sheet2!B2` — it switches the sheet) and DEFINED
 * NAMES of workbook or active-sheet scope; anything else is refused and the box
 * restores the previous text (probe t147 nbCross/nbInvalid). The same resolver the
 * Go To dialog uses, so all three spellings behave identically.
 */
export function commitDesignerReference(
  d: Designer,
  reference: string,
): boolean {
  // TASK 159 (name box battery `.probe/f159/nb7.json`): the trial does not trim — blanks around the entry or a
  // leading `=` make it invalid; an EMPTY entry is a silent no-op (no alert).
  if (!reference) return true;
  if (reference !== reference.trim() || reference.startsWith('=')) return false;
  const text = reference;
  const list = parseNameBoxEntry(d, text);
  if (list) {
    const workbook = d.getWorkbook();
    if (workbook.getActiveSheet() !== list.sheet) workbook.setActiveSheet(list.sheet.name());
    // TASK 161 (`.probe/t161/nb3.mjs`, both sides): a reference beyond the sheet clamps its START to the last
    // row/column (`Z99` on a 20-column sheet lands on T99, `AA:AB` selects [-1,19,-1,2]); the extent is kept
    // (`B2:Z300` stays 299x25). Bands keep their -1 marker.
    const R = list.sheet.getRowCount(), C = list.sheet.getColumnCount();
    const ranges = list.ranges.map((b) => ({ ...b, row: b.row < 0 ? b.row : Math.min(b.row, R - 1), col: b.col < 0 ? b.col : Math.min(b.col, C - 1) }));
    const first = ranges[0]!;
    applySelection(d, list.sheet, ranges, { row: Math.max(0, first.row), col: Math.max(0, first.col) });
    d.invalidate();
    return true;
  }
  const target = resolveReference(d, text);
  if (target && !target.name) {
    const R = target.sheet.getRowCount(), C = target.sheet.getColumnCount(), b = target.bounds;
    const row = Math.min(b.row, R - 1), col = Math.min(b.col, C - 1);
    // (`B2:Z300` keeps its 299x25 extent on the trial; only the START is clamped — a single cell therefore lands on the last cell)
    target.bounds = { row, col, rowCount: b.rowCount, colCount: b.colCount };
  }
  if (!target) {
    // TASK 147 (official battery nameBox + `.probe` define-via-namebox probe): typing a valid
    // defined-NAME token that is neither an existing name nor a cell reference DEFINES it for the
    // current selection on the trial (workbook scope, absolute `Sheet!$A$1` formula) — it does NOT
    // alert and does NOT move the selection. A genuinely invalid entry still falls through to the
    // caller's "You must enter a valid reference…" alert.
    // `A1048577` (row past the sheet) is an invalid reference there, `XFE1` (column past XFD) a legal name.
    if (isDefinedNameToken(text) && validDefinedName(text) && !/^[A-Za-z]{1,3}\d{7,}$/.test(text)) {
      const workbook = d.getWorkbook();
      const sheet = workbook.getActiveSheet();
      const already = definedNames(workbook).some((entry) => entry.name.toLowerCase() === text.toLowerCase() && (entry.scope === 'Workbook' || entry.scope === sheet.name()));
      if (!already) {
        try {
          workbook.addCustomName(text, absoluteNameReference(sheet as unknown as Worksheet), 0, 0, '');
          d.invalidate();
        } catch { /* an engine rejection keeps the silent no-op (no alert) */ }
      }
      return true;
    }
    return false;
  }
  const workbook = d.getWorkbook();
  const activeSheet = workbook.getActiveSheet();
  if (activeSheet !== target.sheet) workbook.setActiveSheet(target.sheet.name());
  applySelection(d, target.sheet, [target.bounds], target.bounds);
  if (target.name) d.setNameBoxSelection(target.name, target.bounds.row, target.bounds.col);
  d.invalidate();
  return true;
}

/** The trial's `Sheet!$C$4:$D$5` absolute reference for the current selection (single cell when the
 *  selection is a row/column/whole-sheet band). */
export function absoluteNameReference(sheet: Worksheet): string {
  const R = sheet.getRowCount(), C = sheet.getColumnCount();
  const sel = sheet.getSelections()[0] ?? { row: sheet.getActiveRowIndex(), col: sheet.getActiveColumnIndex(), rowCount: 1, colCount: 1 };
  let row = sel.row, rowCount = sel.rowCount, col = sel.col, colCount = sel.colCount;
  if (row < 0 || col < 0 || rowCount < 1 || colCount < 1) { row = sheet.getActiveRowIndex(); col = sheet.getActiveColumnIndex(); rowCount = 1; colCount = 1; }
  const colLetter = (index: number): string => { let out = ''; for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) out = String.fromCharCode(65 + ((n - 1) % 26)) + out; return out; };
  const q = /^[A-Za-z_][A-Za-z0-9_.]*$/.test(sheet.name()) ? sheet.name() : `'${sheet.name()}'`;
  const a1 = `${q}!$${colLetter(col)}$${Math.min(row + 1, R)}`;
  // The second corner does not repeat the sheet name: `Data!$E$4:$F$5`, not `Data!$E$4:Data!$F$5`.
  const b1 = `$${colLetter(Math.min(col + colCount - 1, C - 1))}$${Math.min(row + rowCount, R)}`;
  return a1 === `${q}!${b1}` ? a1 : `${a1}:${b1}`;
}

function columnName(col: number): string {
  let out = "";
  for (let n = col + 1; n > 0; n = Math.floor((n - 1) / 26))
    out = String.fromCharCode(65 + ((n - 1) % 26)) + out;
  return out;
}
