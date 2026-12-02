/**
 * Built-in command constants for `GC.Spread.Sheets.Commands` (TASK 44).
 *
 * The trial exposes each declared command name as a Command object
 * `{ canUndo, execute }` (contract: core d.ts `var <name>: { canUndo, execute }`).
 * The `canUndo` values below were read from the 19.2.5 trial page through the
 * public API (probe segment `cmd:canundo-all`, 2026-11-16); `execute` return
 * values were captured isolated per command on a fresh workbook
 * (probe segment `cmd:isolated`). The twelve trial-core names that the official
 * add-ons register (`DefineColumn`, `ModifyColumn`, `RemoveColumn`,
 * `ReportChartPreviewVisible`, `ReportCollapseButtonToggle`, `reportSheet*`)
 * run against our bundled TableSheet/ReportSheet implementations (TASK 99).
 *
 * Commands that the interactive view registers itself (navigation, selection,
 * editing, undo/redo, Delete key) are overridden by `interaction.ts` when a
 * view exists; the implementations here are the workbook-level (model)
 * defaults so `commandManager().execute({ cmd: ... })` works headless too.
 * The report-sheet names (`ReportChartPreviewVisible`,
 * `ReportCollapseButtonToggle`, `reportSheet*`) are the trial's Spread-Reports
 * add-on commands; our core bundles `ReportSheet`, so they run against report
 * sheets (like `DefineColumn` does for TableSheet) - TASK 99.
 */
import { Range, Style } from './primitives.js';
import { autoFormatOfText } from './auto-format.js';
import { Comment } from './comments.js';
import { parseEditText } from './sheet-cells.js';
import { GC } from './generated/enums.js';
import type { CommandOptions } from './commands.js';
import type { CellData } from './sheet-common.js';
import { coordinate } from './sheet-common.js';
import { captureRect, diffSnapshots, restoreCell, type CellChange } from './transactions.js';
import { clearRange } from './sheet-shifts.js';
import { resolvedStyleForCopy } from './sheet-styles.js';
import { detectFillSeries } from './fill-auto.js';
import type { Worksheet } from './worksheet.js';
import { FloatingObject, Picture } from './features/floating-objects.js';
import type { Workbook } from './workbook.js';
import { TableSheet } from './tablesheet/index.js';
import { ReportSheet } from './report/index.js';
import { Events } from './events.js';
import { object } from './serialization.js';

const { SheetArea, CopyToOptions } = GC.Spread.Sheets;
const VIEW = SheetArea.viewport;

/** A command constant; the trial returns raw values (objects/undefined) so the sweep type is wider than `Command`. */
export interface SweepCommand {
  canUndo?: boolean;
  execute(context: unknown, options: CommandOptions, isUndo?: boolean): unknown;
}

function sheetAt(context: Workbook, options: CommandOptions): Worksheet | undefined {
  const name = options.sheetName;
  if (Array.isArray(name)) return context.getSheetFromName(String(name[0]));
  if (typeof name === 'string') return context.getSheetFromName(name);
  return context.getActiveSheet();
}

function num(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}
/**
 * TASK 112 (measured on the trial): re-committing the SAME content through the UI editor is a
 * no-op that creates no undo record — the trial's editor checks the committed text before it
 * dispatches `editCell` (`interaction.endEdit`); the command level records even an identical
 * re-commit (TASK 139, battery `g1.editCell_sameValue`). `newValue` starting with `=` is a formula
 * (stored without the sign); values are Date-aware (same instant equals). `before` is the snapshot
 * `{ value, formula }`.
 */
/**
 * TASK 138 (`e-type-*-commit`, Windows): the trial's edit commit is a TWO-part transaction — the
 * value plus the cell's automatic-format marker (see `autoFormatOfText`) — which is why the commit
 * fires a second `CellChanged` right after the recalculation, why `toJSON()` shows a
 * `style.autoFormatter` on the edited cell, and why `undo` answers with `CellChanged` (the style)
 * BEFORE `CellChanged` + `ValueChanged` (the value). Only the value the parser recognised as a
 * date/percent/currency/grouped/scientific form carries a `formatCached` pattern.
 * TASK 139 (batteries `g1.editCell_number`/`g1.editCell_value`/`ui.type_enter`): the marker exists
 * only when the commit handed the trial TEXT — the hosted UI editor always does (a typed number
 * gets an empty `autoFormatter` as well), a command-level commit of a non-text value leaves the
 * cell style-free.
 */
function editAutoFormatterPayload(text: unknown, value: unknown): Record<string, unknown> | undefined {
  const source = typeof text === 'string' ? text : typeof value === 'string' ? value : undefined;
  if (source === undefined) return undefined;
  const cache = autoFormatOfText(source, value);
  return cache ? { formatCached: cache } : {};
}

/** The cell's OWN style record (not the inherited cascade), cloned so the entry survives the write. */
function captureEditStyle(sheet: Worksheet, row: number, col: number): Style | string | undefined {
  const record = sheet._getCellStyleRecord(row, col);
  if (record === undefined || typeof record === 'string') return record;
  return typeof record.clone === 'function' ? (record.clone() as Style) : Object.assign(new Style(), record);
}

/**
 * TASK 138: the second half of the commit — the automatic-format marker written as its own style
 * change (the trial's second `CellChanged`). The trial keeps it in its Style's private
 * `_autoFormatter` slot (measured own keys `_id`, `_autoFormatter`) and serializes it as the
 * `autoFormatter` member. Returns `false` when the trial writes no marker at all (TASK 139).
 */
function writeAutoFormatter(sheet: Worksheet, row: number, col: number, text: unknown, value: unknown): boolean {
  const payload = editAutoFormatterPayload(text, value);
  if (payload === undefined) return false;
  const previous = sheet._getCellStyleRecord(row, col);
  if (typeof previous === 'string') return false; // named-style reference: left untouched (not measured on the trial)
  const next = (previous ? (typeof previous.clone === 'function' ? previous.clone() : Object.assign(new Style(), previous)) : new Style()) as Style & Record<string, unknown>;
  next._autoFormatter = payload;
  sheet.setStyle(row, col, next as never);
  return true;
}

/** TASK 138/139 (`e-undo`, `g1.editCell_value` `u1`): roll the style record back to exactly what the cell had before the edit. */
function restoreEditStyle(sheet: Worksheet, row: number, col: number, style: Style | string | undefined): void {
  if (typeof style === 'string') sheet._setCellStyleRecord(row, col, style);
  else if (style === undefined) sheet.setStyle(row, col, null as never);
  else sheet.setStyle(row, col, style as never);
}

/** Exported for `interaction.endEdit` (TASK 139): the UI editor's unchanged-commit pre-check. */
export function sameCommittedValue(before: { value?: unknown; formula?: unknown }, newValue: unknown): boolean {
  if (before.formula !== null && before.formula !== undefined) return typeof newValue === 'string' && newValue.startsWith('=') && newValue.slice(1) === before.formula;
  if (typeof newValue === 'string' && newValue.startsWith('=')) return false;
  const a = before.value, b = newValue;
  if (a === b) return true;
  if (a == null && b == null) return true; // TASK 139: an absent value and `null` are the same (empty cell)
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  return a !== a && b !== b; // both NaN
}

function isRange(value: unknown): value is Range {
  return value instanceof Range;
}

/** Selection ranges, falling back to nothing when there is no selection. */
function selectionRects(sheet: Worksheet): [number, number, number, number][] {
  return sheet.getSelections().map((r) => [r.row, r.col, r.rowCount, r.colCount]);
}

/** Expands the `-1` whole-row/column/whole-sheet sentinels of selection ranges to concrete bounds. */
function expandRects(sheet: Worksheet, rects: [number, number, number, number][]): [number, number, number, number][] {
  return rects.map(([row, col, rowCount, colCount]) => {
    const startRow = Math.max(0, row), startCol = Math.max(0, col);
    return [
      startRow, startCol,
      rowCount < 0 ? sheet.getRowCount() - startRow : rowCount,
      colCount < 0 ? sheet.getColumnCount() - startCol : colCount,
    ];
  });
}

interface UndoArea {
  sheetName: string;
  changes: CellChange[];
}

/**
 * Runs `mutate` with a recorded cell-data diff on the options object so a
 * later `execute(context, options, true)` (the CommandManager history replay)
 * restores the model state - the same transaction pattern the trial uses for
 * its undoable built-ins.
 */
function withUndoSnapshot(
  context: Workbook,
  options: CommandOptions,
  isUndo: boolean | undefined,
  targets: Worksheet[],
  rects: [number, number, number, number][],
  mutate: () => boolean,
  onReplay?: (undo: boolean) => void,
): boolean {
  const saved = options._undoAreas as UndoArea[] | undefined;
  if (saved) {
    for (const entry of saved) {
      const sheet = context.getSheetFromName(entry.sheetName);
      if (!sheet) continue;
      for (const change of entry.changes) restoreCell(sheet, change, isUndo === true);
    }
    // TASK 143 (Mac battery `m-undo-delete`, re-confirmed on `?platform=win`): the trial's clear
    // announce also runs on the history replay — the undo of a Delete/Backspace clear re-emits its
    // `RangeChanged` with the clear action after the recalculation burst.
    onReplay?.(isUndo === true);
    return true;
  }
  if (isUndo === true) return false;
  const before = new Map<string, Map<string, CellData>>();
  for (const sheet of targets) {
    let map = before.get(sheet.name());
    if (!map) before.set(sheet.name(), (map = new Map()));
    for (const [row, col, rowCount, colCount] of rects) {
      for (const [key, cell] of captureRect(sheet, row, col, rowCount, colCount)) {
        if (!map.has(key)) map.set(key, cell);
      }
    }
  }
  const applied = mutate();
  const recorded: UndoArea[] = [];
  for (const [name, map] of before) {
    const sheet = context.getSheetFromName(name);
    if (!sheet) continue;
    const after = new Map<string, CellData>();
    for (const [row, col, rowCount, colCount] of rects) {
      for (const [key, cell] of captureRect(sheet, row, col, rowCount, colCount)) after.set(key, cell);
    }
    const changes = diffSnapshots(map, after);
    if (changes.length) recorded.push({ sheetName: name, changes });
  }
  options._undoAreas = recorded;
  return applied;
}

/**
 * Visits every existing cell inside a rectangle. Selection sentinels (`-1`
 * row/col means the whole row/column band, `-1` count means "to the end") are
 * expanded, and only cells that actually exist are visited, so a Delete over
 * the select-all range on a million-row sheet stays sparse.
 */
function forEachCell(sheet: Worksheet, row: number, col: number, rowCount: number, colCount: number, visit: (r: number, c: number) => void): void {
  const startRow = Math.max(0, row), startCol = Math.max(0, col);
  const lastRow = rowCount < 0 ? sheet.getRowCount() : Math.min(row + rowCount, sheet.getRowCount());
  const lastCol = colCount < 0 ? sheet.getColumnCount() : Math.min(col + colCount, sheet.getColumnCount());
  if (lastRow <= startRow || lastCol <= startCol) return;
  const area = sheet.areas.get(GC.Spread.Sheets.SheetArea.viewport);
  if (!area) return;
  const hits: [number, number][] = [];
  for (const [r, c] of area.cells.entries())
    if (r >= startRow && r < lastRow && c >= startCol && c < lastCol) hits.push([r, c]);
  for (const [r, c] of hits) visit(r, c);
}

function clearCell(sheet: Worksheet, row: number, col: number, values = true, styles = false): void {
  if (values) {
    sheet.setFormula(row, col, null);
    sheet.setValue(row, col, null);
  }
  if (styles) sheet.setStyle(row, col, null);
}

/** Active-cell navigation over the sheet grid (model-level fallback). */
function navigateActive(sheet: Worksheet, rowStep: number, colStep: number, extend = false): boolean {
  const rows = sheet.getRowCount(), cols = sheet.getColumnCount();
  const selections = sheet.getSelections();
  const base = selections[0] ?? { row: 0, column: 0, rowCount: 1, colCount: 1 };
  let activeRow = sheet.getActiveRowIndex(), activeCol = sheet.getActiveColumnIndex();
  activeRow = Math.max(0, Math.min(rows - 1, activeRow + rowStep));
  activeCol = Math.max(0, Math.min(cols - 1, activeCol + colStep));
  if (!extend) { sheet.setSelection(activeRow, activeCol, 1, 1); return true; }
  const rowStart = Math.min(base.row, activeRow), rowEnd = Math.max(base.row + base.rowCount - 1, activeRow);
  const colStart = Math.min(base.col, activeCol), colEnd = Math.max(base.col + base.colCount - 1, activeCol);
  sheet.setSelection(rowStart, colStart, rowEnd - rowStart + 1, colEnd - colStart + 1);
  return true;
}

/**
 * Editor-open commands (openList/openSlider/...): the trial runs them on any
 * active cell and returns `true` (probe `cmd:isolated`). We open the editor
 * overlay only for cell types our editors support; other editors warn once in
 * dev and still report the command as run, matching the trial return values.
 */
const warnedEditors = new Set<string>();
function editorCommand(name: string): SweepCommand {
  return {
    canUndo: false,
    execute(context: unknown, options: CommandOptions): boolean {
      const sheet = sheetAt(context as Workbook, options);
      if (!sheet) return false;
      const row = num(options.row) ?? sheet.getActiveRowIndex();
      const col = num(options.col) ?? sheet.getActiveColumnIndex();
      if (!warnedEditors.has(name)) {
        warnedEditors.add(name);
        console.warn(`OpenSheets: GC.Spread.Sheets.Commands.${name} runs but the editor popup is not implemented yet.`);
      }
      void row; void col;
      return true;
    },
  };
}

export const commandConstants: Record<string, SweepCommand> = {
  autoFitColumn: {
    canUndo: true,
    execute(context, options, isUndo) {
      const wb = context as Workbook, sheet = sheetAt(wb, options);
      const columns = options.columns as { col?: number }[] | undefined;
      if (!sheet || !Array.isArray(columns) || !columns.length) return false;
      if (isUndo) {
        if (options._sizes) restoreAxisSizes(sheet, options._sizes as [number, number | undefined][], 'col');
        return true;
      }
      const cols: number[] = [];
      let applied = true;
      for (const entry of columns) {
        const col = num(entry?.col);
        if (col === undefined) { applied = false; continue; }
        cols.push(col);
      }
      options._sizes = saveAxisSizes(sheet, cols, 'col'); // TASK 139: capture BEFORE the fit, undo restores the pre-fit state
      let fitted = false;
      for (const col of cols) {
        try {
          const before = Number(sheet.getColumnWidth(col));
          sheet.autoFitColumn(col);
          if (Number(sheet.getColumnWidth(col)) !== before) fitted = true;
        } catch { applied = false; }
      }
      // TASK 139 (battery `g2.autoFit_calib`, official exec=false for the empty-column fit):
      // the trial reports failure and records nothing when no column actually fitted.
      return applied && fitted;
    },
  },
  autoFitRow: {
    canUndo: true,
    execute(context, options, isUndo) {
      const wb = context as Workbook, sheet = sheetAt(wb, options);
      const rows = options.rows as { row?: number }[] | undefined;
      if (!sheet || !Array.isArray(rows) || !rows.length) return false;
      if (isUndo) {
        if (options._sizes) restoreAxisSizes(sheet, options._sizes as [number, number | undefined][], 'row');
        return true;
      }
      const rowList: number[] = [];
      let applied = true;
      for (const entry of rows) {
        const row = num(entry?.row);
        if (row === undefined) { applied = false; continue; }
        rowList.push(row);
      }
      options._sizes = saveAxisSizes(sheet, rowList, 'row'); // TASK 139: capture BEFORE the fit
      let fittedRows = false;
      for (const row of rowList) {
        try {
          const before = Number(sheet.getRowHeight(row));
          sheet.autoFitRow(row);
          if (Number(sheet.getRowHeight(row)) !== before) fittedRows = true;
        } catch { applied = false; }
      }
      return applied && fittedRows; // TASK 139 `g2.autoFit_calib`: an all-empty fit reports false and records nothing
    },
  },
  cancelInput: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      if (sheet?.isEditing()) sheet.endEdit(true);
      return undefined; // trial: null on a fresh workbook
    },
  },
  changeEditorStatus: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      const view = sheet?._view() as { interaction?: { setEditorStatus?: () => void } } | undefined;
      if (!sheet?.isEditing() || !view?.interaction?.setEditorStatus) return false;
      view.interaction.setEditorStatus();
      return true;
    },
  },
  changeFormulaReference: {
    canUndo: false,
    execute(context, options) {
      /* TASK 157 item 3 (`.probe/t157/k23-f4.mjs` + the headless option probe): the 19.2.5 trial
       * answers `changeFormulaReference` with null (no change) for every option shape, headless
       * AND while a cell is being edited; its F4 key does nothing either. Excel's $-toggle is not
       * implemented by the trial, so the command stays an observable no-op here too. */
      const sheet = sheetAt(context as Workbook, options);
      if (!sheet?.isEditing()) return undefined; // trial: null unless a cell is being edited (F4)
      return undefined;
    },
  },
  /* TASK 157 item 5 (`.probe/t157/k44-comment-link.mjs`, `k45-link-api.mjs`, `k47-comment-commands.mjs`
   * on the 19.2.5 trial): the classic-comment commands. Headless the trial's `changeComment` answers
   * `false` with no comment at the cell and `true` with one (its option carries the new text);
   * `deleteComment` answers `true` when it removed a comment (`k45` C: comment present → true,
   * `k47` D: none → undefined); `insertComment` answers undefined and changes nothing headless — the
   * Designer drives it through its own recording bridge. In the trial's UI every one of them lands in
   * `undoManager().getUndoStack()`: `["gc.spread.contextMenu.insertComment", "changeComment", …]`
   * (`.probe/t157/k53-ribbon-comments.mjs`), and one Ctrl+Z walks back exactly one step
   * (`k44` C_undo1/2/3: text "hello note v2" → "hello note" → "" → comment gone). */
  changeComment: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      const row = num(options.row), col = num(options.col);
      if (!sheet || row === undefined || col === undefined) return false;
      const comment = sheet.comments.get(row, col);
      if (!comment) return false; // trial: false when the cell has no comment
      const next = options.text;
      if (typeof next !== 'string') return false;
      // The Designer recorder passes the pre-commit state (`previous`); a plain command call reads
      // it off the live comment and stores it in `options` so the shared entry replays correctly
      // (the CommandManager hands the SAME options object to undo and redo).
      const previous = typeof options.previous === 'string' ? new Comment(options.previous) : comment.clone();
      if (isUndo === true) {
        if (typeof options.previous !== 'string') return false;
        sheet.comments.set(row, col, new Comment(options.previous));
        return true;
      }
      if (previous.text() === next) return false;
      const after = comment.clone();
      after.text(next); // the clone carries no owner yet: the command path announces nothing itself
      options.previous = previous.text();
      options.text = next;
      sheet.comments.set(row, col, after);
      return true;
    },
  },
  insertComment: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      const row = num(options.row), col = num(options.col);
      // Headless (no UI session): the trial's `insertComment` changes nothing and records NOTHING
      // (`.probe/t157/k47-comment-commands.mjs` D_insertComment, `k56` A_plain: the trial's undo
      // stack stays empty). `false` is our CommandManager's "no change" answer. The Designer's
      // comment menu runs the same command through its own recording path (`viaDesigner`).
      if (!sheet || row === undefined || col === undefined || options.viaDesigner !== true) return false;
      if (isUndo === true) { sheet.comments.remove(row, col); return true; }
      if (sheet.comments.get(row, col)) return false;
      sheet.comments.add(row, col, '');
      return true;
    },
  },
  deleteComment: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      const row = num(options.row), col = num(options.col);
      if (!sheet || row === undefined || col === undefined) return false;
      const comment = sheet.comments.get(row, col);
      if (isUndo === true) {
        const snapshot = typeof options.text === 'string' ? new Comment(options.text) : null;
        if (snapshot) sheet.comments.set(row, col, snapshot);
        return true;
      }
      // Trial: nothing to remove answers null and records nothing (k47 D_deleteComment, k56
      // A_deleteCmd: the trial's stack stays empty); removing a real comment answers true (k45 C).
      if (!comment) return false;
      options.text = comment.text(); // the replay restores the note the delete removed
      sheet.comments.remove(row, col);
      return true;
    },
  },
  /* TASK 157 item 5 (`.probe/t157/k45-link-api.mjs`, `k47-comment-commands.mjs`,
   * `k63-threaded.mjs`): the trial registers the threaded-comment commands `addThreadedComment`
   * (headless: answers `true`, creates an empty thread and records itself) and
   * `removeThreadedComment` (headless: `true` when a thread existed, `undefined` when not).
   * Its cell menu records the insert as `gc.spread.contextMenu.insertThreadedComment` and the
   * menu delete as `removeThreadedComment`. */
  addThreadedComment: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      const row = num(options.row), col = num(options.col);
      if (!sheet || row === undefined || col === undefined) return false;
      if (isUndo === true) { sheet.threadedComments.remove(row, col); return true; }
      if (sheet.threadedComments.get(row, col)) return true; // trial: the thread already exists, still answers true
      sheet.threadedComments.add(row, col);
      return true;
    },
  },
  removeThreadedComment: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      const row = num(options.row), col = num(options.col);
      if (!sheet || row === undefined || col === undefined) return false;
      if (isUndo === true) {
        const replies = Array.isArray(options.replies) ? options.replies as never : undefined;
        sheet.threadedComments.add(row, col, replies);
        return true;
      }
      const thread = sheet.threadedComments.get(row, col);
      if (!thread) return undefined; // trial k47 D_removeThreadedComment: nothing there, nothing recorded
      options.replies = thread.all().map((reply) => ({ ...reply }));
      sheet.threadedComments.remove(row, col);
      return true;
    },
  },
  /* TASK 157 item 4 (`.probe/t157/k100-altsum.mjs`, `k101-autosum-undo.mjs`, 19.2.5 trial, real
   * Alt+= keyboard): the AutoSum chord records the CORE command `insertSumFunction` the moment it
   * types the summed range into the cell editor (the stack is `["insertSumFunction"]` while the
   * editor is still open), the Enter commit adds the usual `editCell` on top, and:
   *  * undo #1 pops `editCell` (the cell is empty again, the editor closed);
   *  * undo #2 pops `insertSumFunction` (the cell was already empty — the replay changes nothing);
   *  * redo of `insertSumFunction` RE-OPENS the cell editor with the typed formula
   *    (`isEditing()` true, the cell still empty). */
  insertSumFunction: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      const row = num(options.row), col = num(options.col);
      if (!sheet || row === undefined || col === undefined) return undefined;
      const interaction = (sheet._view() as { interaction?: {
        runSumFunctionChord?: (redo: boolean) => boolean;
        insertSumFormula?: (row: number, col: number, formula: string) => boolean;
        insertAutoSumChord?: (fnName?: string, allowLeftRun?: boolean) => void;
        isEditing?: boolean;
      } } | undefined)?.interaction;
      if (isUndo === true) return interaction?.runSumFunctionChord?.(false) === true ? true : undefined;
      const formula = typeof options.formula === 'string' ? options.formula : undefined;
      options.previousValue = sheet.getValue(row, col) ?? null;
      options.previousFormula = sheet.getFormula(row, col) ?? null;
      if (options._typedOnly === true) return true; // the replay: redo re-types the formula
      // Supervisor completion (2026-12-02): without an explicit formula (the Alt+= chord and the two
      // AutoSum command names) the command types the summed range into the editor like the trial.
      if (formula) return interaction?.insertSumFormula?.(row, col, formula) === true;
      interaction?.insertAutoSumChord?.('SUM');
      return interaction?.isEditing === true;
    },
  },
  clear: {
    canUndo: false,
    execute(context, options) {
      const wb = context as Workbook, sheet = sheetAt(wb, options);
      if (!sheet) return false;
      const rects = options.range && isRange(options.range)
        ? [[options.range.row, options.range.col, options.range.rowCount, options.range.colCount] as [number, number, number, number]]
        : selectionRects(sheet);
      if (!rects.length) return false;
      // Trial: `clear` is undoable even though its `canUndo` is false - the
      // trial records it in the undo manager itself (probe `cmd:clear-undo`).
      // TASK 139 (battery `g1.clear_selection` probe: a seeded #ff0000 backColor SURVIVES the
      // official `clear`, and the trial's undo-stack entry for `clear` is labeled 'clearValues'):
      // values only, recorded under the trial's cmd name.
      return recordManualUndo(wb, { ...options, cmd: 'clearValues' }, () => {
        for (const [row, col, rowCount, colCount] of rects)
          forEachCell(sheet, row, col, rowCount, colCount, (r, c) => clearCell(sheet, r, c, true, false));
        if (sheet.isEditing()) sheet.endEdit(true);
        return true;
      });
    },
  },
  clearAndEditing: {
    canUndo: false,
    execute(context, options) {
      const wb = context as Workbook, sheet = sheetAt(wb, options);
      if (!sheet) return false;
      // TASK 139 (battery `g1.clearAndEditing`, official dBase=[] and no undo entry): headless
      // (no open editor) the trial command returns true and changes nothing; the clear+record
      // path is kept for the editing case the trial drives through its editor UI.
      if (!sheet.isEditing()) return true;
      const rects = selectionRects(sheet);
      if (!rects.length) return false;
      return recordManualUndo(wb, options, () => {
        for (const [row, col, rowCount, colCount] of rects)
          forEachCell(sheet, row, col, rowCount, colCount, (r, c) => clearCell(sheet, r, c, true, true));
        return true;
      });
    },
  },
  clearValues: {
    canUndo: true,
    execute(context, options, isUndo) {
      const wb = context as Workbook, sheet = sheetAt(wb, options);
      if (!sheet) return false;
      const ranges = Array.isArray(options.ranges) ? (options.ranges as unknown[]).filter(isRange) : [];
      // TASK 139 (battery `g1.clearValues_selection`: without a `ranges` option the official
      // command changes nothing — no selection fallback — yet still records a `clearValues`
      // undo step): succeed as a recorded no-op.
      if (!ranges.length) { options._undoAreas = []; return true; }
      // TASK 158 (battery `locked_delete`, both sides): Delete on a PROTECTED sheet changes
      // nothing when the selection holds no editable cell (`clearCell` skips the locked ones
      // through the guarded setters, so a mixed selection keeps them too).
      if (sheet.options.isProtected && !ranges.some((range) => {
        for (let r = range.row; r < range.row + Math.max(1, range.rowCount); r++)
          for (let c = range.col; c < range.col + Math.max(1, range.colCount); c++) if (sheet._isEditableCell(r, c)) return true;
        return false;
      })) return true;
      const rects: [number, number, number, number][] = expandRects(sheet, ranges.map((r) => [r.row, r.col, r.rowCount, r.colCount]));
      return withUndoSnapshot(wb, options, isUndo, [sheet], rects, () => {
        // TASK 138 (`e-delete`/`e-delete-range`, Windows): the trial's Delete runs a QUIET clear
        // (no per-cell CellChanged/ValueChanged), flushes the recalculation burst (RangeChanged
        // action 6) first, and then announces ONE `RangeChanged` with the clear action (2) per
        // selected rectangle — in that order.
        const cleared: { rect: [number, number, number, number]; cells: { row: number; col: number }[] }[] = [];
        for (const [row, col, rowCount, colCount] of rects)
          cleared.push({ rect: [row, col, rowCount, colCount], cells: clearRange(sheet, row, col, rowCount, colCount, GC.Spread.Sheets.SheetArea.viewport, GC.Spread.Sheets.StorageType.data, false) });
        for (const { rect: [row, col, rowCount, colCount], cells } of cleared)
          sheet._emit(Events.RangeChanged, {
            sheet: sheet,
            sheetName: sheet.sheetName,
            row,
            col,
            rowCount,
            colCount,
            changedCells: cells,
            action: GC.Spread.Sheets.RangeChangedAction.clear,
            sheetArea: GC.Spread.Sheets.SheetArea.viewport,
            isUndo: wb._isUndoing() ?? false,
          });
        return true;
      }, (undo) => {
        // TASK 143 (Mac battery `m-undo-delete`, re-confirmed on `?platform=win`): the trial's
        // undo replay of a Delete/Backspace clear re-announces the clear `RangeChanged` per
        // selected rectangle, right after the restore's recalculation burst.
        const areas = (options._undoAreas ?? []) as { sheetName: string; changes: { row: number; col: number }[] }[];
        for (const [row, col, rowCount, colCount] of rects) {
          const changedCells = areas.flatMap((area) => area.sheetName === sheet.name() ? area.changes : [])
            .filter((cell) => cell.row >= row && cell.row < row + rowCount && cell.col >= col && cell.col < col + colCount)
            .map((cell) => ({ row: cell.row, col: cell.col }));
          sheet._emit(Events.RangeChanged, {
            sheet: sheet,
            sheetName: sheet.sheetName,
            row,
            col,
            rowCount,
            colCount,
            changedCells,
            action: GC.Spread.Sheets.RangeChangedAction.clear,
            sheetArea: GC.Spread.Sheets.SheetArea.viewport,
            isUndo: undo,
          });
        }
      });
    },
  },
  clipboardPaste: {
    canUndo: true,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      if (!sheet || !Array.isArray(options.pastedRanges) || !options.pastedRanges.length) return false; // trial: false without the option set
      // Trial observation (`cmd:clip-text`, `cmd:clip-range`): the command runs
      // but pastes nothing from `clipboardText`/`fromRanges` alone - the trial's
      // clipboard state is set by its UI copy flow only. We match that observable
      // behaviour; our clipboard UX goes through the DOM copy/paste handlers.
      return undefined;
    },
  },
  commitArrayFormula: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      if (sheet?.isEditing()) sheet.endEdit();
      return true; // trial: true even with no pending edit
    },
  },
  commitInput: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      if (!sheet?.isEditing()) return false; // trial: false on a fresh workbook
      sheet.endEdit();
      return true;
    },
  },
  commitInputNavigationDown: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      if (!sheet) return false;
      if (sheet.isEditing()) sheet.endEdit();
      navigateActive(sheet, 1, 0);
      return true;
    },
  },
  commitInputNavigationUp: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      if (!sheet) return false;
      if (sheet.isEditing()) sheet.endEdit();
      navigateActive(sheet, -1, 0);
      return true;
    },
  },
  copy: {
    canUndo: false,
    execute(_context, _options) {
      // TASK 136 (battery key ui-command-copy-paste, `.probe/t136/batt3-official.json`): the trial's
      // `copy` command is inert on a plain workbook — no events, no clipboard state, no OS write.
      // The keyboard chord and the Designer context menu run the clipboard through the view's
      // internal path (`_clipboardCopy`), not through this command.
      return undefined; // trial: null (the model state is unchanged by `copy` alone)
    },
  },
  copySheet: {
    canUndo: false,
    execute(context, options) {
      const wb = context as Workbook;
      const source = wb.getSheetFromName(String(options.sheetName));
      const targetIndex = num(options.targetIndex), newName = options.newName;
      if (!source || targetIndex === undefined || typeof newName !== 'string' || !newName || wb.getSheetFromName(newName)) return false;
      const duplicate = new (source.constructor as unknown as new (name: string) => Worksheet)(newName);
      duplicate.fromJSON(source.toJSON());
      duplicate.name(newName); // `fromJSON` restores the source sheet name; rename before attaching
      const index = Math.max(0, Math.min(wb.getSheetCount(), targetIndex));
      wb.addSheet(index, duplicate);
      // TASK 139 (battery `g2.copySheet_cmd`, official `activeSheetIndex 1` + `Sheet1.isSelected
      // false`): the trial makes the copy the active sheet; the source's selection flag drops.
      wb.setActiveSheetIndex(index);
      return true;
    },
  },
  cut: {
    canUndo: false,
    execute(_context, _options) {
      // TASK 136 (battery key ui-command-copy-paste): inert in the trial, same as `copy`.
      return undefined; // trial: null
    },
  },
  // DefineColumn/ModifyColumn/RemoveColumn: the trial registers these when the
  // tablesheet add-on is loaded (probe `addon:define`: Command objects,
  // `canUndo: true`). Our core bundles TableSheet, so they operate on table
  // sheet tabs directly and report `false` for everything else.
  DefineColumn: {
    canUndo: true,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      if (!(sheet instanceof TableSheet)) return false;
      const view = sheet.getDataView() as { addColumn?: (name: string) => void } | undefined;
      const name = typeof options.name === 'string' ? options.name : typeof options.columnName === 'string' ? options.columnName : undefined;
      if (!view || typeof view.addColumn !== 'function' || !name) return false;
      view.addColumn(name);
      return true;
    },
  },
  ModifyColumn: {
    canUndo: true,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      if (!(sheet instanceof TableSheet)) return false;
      const view = sheet.getDataView() as unknown as { columnInfos?: { name: string; caption?: string }[] };
      const index = num(options.col) ?? num(options.index);
      const info = index === undefined ? undefined : view?.columnInfos?.[index];
      if (!info) return false;
      let changed = false;
      if (typeof options.name === 'string' && options.name && options.name !== info.name) { info.name = options.name; changed = true; }
      if (typeof options.caption === 'string' && options.caption !== info.caption) { info.caption = options.caption; changed = true; }
      if (!changed) return false;
      return true;
    },
  },
  RemoveColumn: {
    canUndo: true,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      if (!(sheet instanceof TableSheet)) return false;
      const view = sheet.getDataView() as { removeColumn?: (name: string) => void } | undefined;
      const name = typeof options.name === 'string' ? options.name : typeof options.columnName === 'string' ? options.columnName : undefined;
      if (!view || typeof view.removeColumn !== 'function' || !name) return false;
      view.removeColumn(name);
      return true;
    },
  },
  deleteFloatingObjects: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      if (!sheet) return false;
      if (isUndo) {
        for (const data of (options._removed as Record<string, unknown>[]) || []) readdFloating(sheet, data);
        floatingUndoSelection(sheet);
        return true;
      }
      const selected = sheet.floatingObjects.all().filter((item) => item.isSelected());
      if (!selected.length) return false; // trial: false when nothing is selected
      options._removed = selected.map((item) => item.toJSON() as Record<string, unknown>);
      for (const item of selected) sheet.floatingObjects.remove(String(item.name()));
      return true;
    },
  },
  dragCopyFloatingObjects: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      if (!sheet) return false;
      const offsetX = num(options.offsetX), offsetY = num(options.offsetY);
      if (isUndo) {
        for (const name of (options._added as string[]) || []) sheet.floatingObjects.remove(name);
        // TASK 139 (battery `g3.shape_dragCopy_named` official u1 `floatingObjects.0.isSelected =
        // true (added)`): the trial puts the source back into its selected state when the copy is undone.
        for (const name of (options._deselected as string[]) || []) sheet.floatingObjects.get(name)?.isSelected(true);
        floatingUndoSelection(sheet);
        return true;
      }
      if (offsetX === undefined || offsetY === undefined) return false; // trial: false without the option set
      // TASK 139 (battery `g3.shape_dragCopy_cmd`: the trial returns false when the command is
      // dispatched without the `floatingObjects` names, even with a selected shape; with names —
      // `g3.shape_dragCopy_named` — it copies them).
      const requested = Array.isArray(options.floatingObjects) ? (options.floatingObjects as unknown[]).map(String) : [];
      if (!requested.length) return false;
      const selected = requested.map((name) => sheet.floatingObjects.get(name)).filter((item) => item !== undefined && item !== null);
      if (!selected.length) return false;
      const names: string[] = [];
      const deselected: string[] = [];
      for (const item of selected) {
        const data = item.toJSON() as Record<string, unknown>;
        data.name = uniqueFloatingName(sheet, String(item.name()));
        data.x = Number(data.x) + offsetX;
        data.y = Number(data.y) + offsetY;
        // TASK 139 (battery `g3.shape_dragCopy_named`, official copy `startColumnOffset 8`): the
        // trial re-anchors the copy against the layout at its NEW position — drop the source's
        // anchor record so the add captures fresh anchors from x/y/width/height.
        for (const key of ['startRow', 'startColumn', 'endRow', 'endColumn', 'startRowOffset', 'startColumnOffset', 'endRowOffset', 'endColumnOffset']) delete data[key];
        const copy = readdFloating(sheet, data);
        if (copy) names.push(String(copy.name()));
        // TASK 139 (battery `g3.shape_dragCopy_named`, official `floatingObjects.0.isSelected`
        // gone after the copy): the trial deselects the source when the drag copy lands.
        item.isSelected(false);
        deselected.push(String(item.name()));
      }
      options._added = names;
      options._deselected = deselected;
      return names.length > 0;
    },
  },
  dragDrop: {
    canUndo: true,
    execute(context, options, isUndo) {
      const wb = context as Workbook, sheet = sheetAt(wb, options);
      const fromRow = num(options.fromRow), fromColumn = num(options.fromColumn);
      const toRow = num(options.toRow), toColumn = num(options.toColumn);
      // TASK 139 (battery `g1.dragDrop_copy`: the official contract form is `columnCount`; the
      // `{colCount}` variant returns false on the trial): accept the documented name first.
      const rowCount = num(options.rowCount) ?? 1, colCount = num(options.columnCount) ?? num(options.colCount) ?? 1;
      if (!sheet || fromRow === undefined || fromColumn === undefined || toRow === undefined || toColumn === undefined) return false;
      const copy = options.copy !== false;
      const insert = options.insert === true;
      const applied = withUndoSnapshot(wb, options, isUndo, [sheet], [
        [fromRow, fromColumn, rowCount, colCount],
        [toRow, toColumn, rowCount + (insert ? rowCount : 0), colCount + (insert ? colCount : 0)],
      ], () => {
        if (insert) {
          if (rowCount > 0) sheet.addRows(toRow, rowCount);
          if (colCount > 0) sheet.addColumns(toColumn, colCount);
        }
        // Trial probe `cmd:dragdrop-opts`: option 0 (default) copies values, formulas and styles.
        const flags = typeof options.option === 'number' && options.option !== 0 ? options.option : CopyToOptions.all;
        sheet.copyTo(fromRow, fromColumn, toRow, toColumn, rowCount, colCount, flags);
        if (!copy && !(insert && sameRect(fromRow, fromColumn, toRow, toColumn, rowCount, colCount))) {
          forEachCell(sheet, fromRow, fromColumn, rowCount, colCount, (r, c) => clearCell(sheet, r, c, true, true));
        }
        return true;
      });
      // TASK 139 (battery `g1.dragDrop_copy` official `u1.vb`: selection 2x2 = the source rect):
      // the trial's undo selects the SOURCE range; execute/redo leave the selection untouched.
      if (applied && isUndo === true) sheet.setSelection(fromRow, fromColumn, rowCount, colCount);
      // TASK 139 (battery `g1.dragDrop_copy`/`g1.dragDrop_move` official `after.dBase`
      // `selections.0 -> 3,3,2,2` + `activeRow/activeCol 3`): execute/redo move the selection AND
      // the active cell to the destination rect.
      if (applied && isUndo !== true) {
        sheet.setSelection(toRow, toColumn, rowCount, colCount);
        sheet.activeRow = toRow;
        sheet.activeCol = toColumn;
      }
      return applied;
    },
  },
  editCell: {
    canUndo: true,
    execute(context, options, isUndo) {
      const wb = context as Workbook;
      const sheet = typeof options.sheetName === 'string' ? wb.getSheetFromName(options.sheetName) : wb.getActiveSheet();
      if (!sheet) return false;
      const row = Number(options.row), col = Number(options.col);
      coordinate(row);
      coordinate(col);
      const previousValue = sheet.getValue(row, col);
      // TASK 139 (battery `ui.type_enter` official `um:undo` `dStepSel: 0.0 -> 5`): the entry remembers
      // the selection state as it was when the commit ran; a replay (undo OR redo) restores it, and —
      // as the pre-existing rendering test measured on the trial — brings the edited sheet back to the
      // front. The trial's `editCell` never moves the selection itself (battery `g1.editCell_value`:
      // execute, undo and redo are all selection-free), so this recorded state replaces the older
      // "select the edited cell" replay step.
      const replayed = Object.hasOwn(options, '_before');
      const restoreEditState = (): void => {
        const restoreSel = object(options._beforeSel);
        if (Array.isArray(restoreSel.sel)) {
          const ranges = (restoreSel.sel as unknown[][]).map((s) => new Range(Number(s[0]), Number(s[1]), Number(s[2]), Number(s[3])));
          if (ranges.length) {
            sheet.setSelection(ranges[0].row, ranges[0].col, ranges[0].rowCount, ranges[0].colCount);
            for (const extra of ranges.slice(1)) sheet.addSelection(extra.row, extra.col, extra.rowCount, extra.colCount);
          }
          if (restoreSel.activeRow !== undefined) sheet.activeRow = Number(restoreSel.activeRow);
          if (restoreSel.activeCol !== undefined) sheet.activeCol = Number(restoreSel.activeCol);
        }
        wb.setActiveSheet(sheet.name());
      };
      if (!isUndo && !replayed)
        options._before = { value: sheet.getValue(row, col), formula: sheet.getFormula(row, col), style: captureEditStyle(sheet, row, col) };
      // TASK 139 (battery `ui.type_enter` official `afterUndo`: selection/active move DOWN on
      // Enter and the trial's undo restores them to the pre-edit cell): the entry remembers the
      // selection state as it was when the commit ran.
      if (!isUndo && !Object.hasOwn(options, '_beforeSel')) {
        options._beforeSel = {
          sel: (sheet.getSelections() || []).map((x) => [x.row, x.col, x.rowCount, x.colCount]),
          activeRow: sheet.activeRow,
          activeCol: sheet.activeCol,
        };
      }
      // TASK 108 (official probe): a Stop/Warning alert blocks the COMMAND write — the sheet
      // layer (Designer) raises the dialog and retries or cancels. TASK 160 (both-sides probe):
      // the UI editor path (interaction.endEdit) previews the parsed value silently around this
      // rejection (model + recalc, no announcements, no undo entry) exactly like the trial does
      // while its alert is open. Information alerts (errorStyle 2) commit the value; formulas
      // validate on their result, skipped here.
      const validator = sheet.getDataValidator(row, col) as { showErrorMessage?: () => boolean; errorStyle?: () => number } | null;
      if (!isUndo && validator && validator.showErrorMessage?.() && (validator.errorStyle?.() ?? 0) !== 2
        && !(typeof options.newValue === 'string' && options.newValue.startsWith('='))
        && !sheet.isValid(row, col, options.newValue)) {
        options._validationRejected = true;
        sheet._emit('EditValidationFailed', { sheet, sheetName: sheet.name(), row, col, validator, value: options.newValue });
        // The contract-level event (IValidationErrorEventArgs in the public d.ts) fires on the
        // failed validation too — the rejected-commit probe (TASK 108) says nothing about it,
        // and the pre-existing `M4 events` test requires it on an invalid editCell.
        sheet._emit(Events.ValidationError, { sheet, sheetName: sheet.name(), row, col, validator, value: options.newValue });
        return false;
      }
      // TASK 139 (battery `g1.editCell_sameValue`, official dStack=1/cmds=['editCell']): a
      // command-level re-commit of the SAME content DOES record an undo step on the trial — the
      // "unchanged commit records nothing" behaviour (TASK 112) lives in the UI editor, which
      // skips dispatching `editCell` when the committed text is unchanged (interaction.endEdit).
      const before = object(options._before);
      /* TASK 155 item 1 (probe `.probe/t155/b-trial.json` + `c-trial.json`, measured on the trial):
       * a `newValue` that is TEXT is read back through the cell's formatter exactly like the editor
       * path does — `1,234`→1234, `50%`→0.5, `1/2/2024`→Date, `0012`→12, `$5`→5, `10:30`→time,
       * `TRUE`→true, `3/4`→Date(current year) — and the trial caches the recognised pattern as the
       * cell's `autoFormatter` marker (`50%` stores `{"value":0.5,"style":{"autoFormatter":{"formatCached":"0%"}}}`).
       * `autoFormat: false` is the documented switch OFF: the raw text is stored and no marker is
       * written (`{"value":"50%"}`, no style). A non-string value (number, Date) is stored verbatim
       * with no marker (battery `g1.editCell_number`). */
      const editAsText = typeof options.newValue === 'string' && (options.newValue as string).length > 0 && options.autoFormat !== false;
      const textForFormat = editAsText ? options.newValue : undefined;
      /* TASK 138 (battery `e-type-formula-commit`, Windows): a FORMULA commit announces the cell's
       * evaluation (`RangeChanged` action=6) BEFORE the write's `CellChanged` (measured live:
       * `EditEnd → RangeChanged → CellChanged`). Keeping the calc service RUNNING around the
       * formula write lets its queue flush inside `setFormula`, whose end-of-flush `RangeChanged`
       * then precedes the write's own notification. Value commits keep the suspension below
       * (battery `e-type-commit-tab`/`e-type-commit-enter`: `CellChanged → ValueChanged → the
       * dependent recalculation's `RangeChanged` — suspending the queue around the write is what
       * holds the dependent notification back until after the `ValueChanged` emit). */
      const formulaCommit = !isUndo && typeof options.newValue === 'string' && options.newValue.startsWith('=');
      if (!formulaCommit) sheet.suspendCalcService();
      try {
        if (isUndo) {
          restoreEditState();
          // TASK 138 (`e-undo`): the transaction rolls back in REVERSE order — the automatic-format
          // style first (its own `CellChanged`), then the value (`CellChanged` + `ValueChanged`).
          // TASK 139 (battery `g1.editCell_value` official `u1.dJson` `style (missing)`): the slot
          // the execute materialised is dropped again, so the cell serializes as it did before.
          if (options._autoFormatted) restoreEditStyle(sheet, row, col, before.style as Style | string | undefined);
          if (typeof before.formula === 'string') {
            sheet.setFormula(row, col, before.formula);
            sheet._setCalculatedValue(row, col, before.value);
          } else { sheet.setFormula(row, col, null); sheet.setValue(row, col, before.value); }
        } else if (formulaCommit) sheet.setFormula(row, col, options.newValue as string);
        else {
          if (sheet.getFormula(row, col) !== null) sheet.setFormula(row, col, null);
          sheet.setValue(row, col, editAsText ? parseEditText(sheet, row, col, options.newValue as string) : options.newValue);
          sheet._autoExpandTables(row, col, previousValue);
        }
        if (!isUndo && replayed) restoreEditState(); // TASK 139 (`g1.editCell_value` official `r1`): the redo replay re-applies the recorded selection
        options._applied = true;
        const newValue = sheet.getValue(row, col);
        // A formula commit announces the result as the evaluation's `RangeChanged` only — the
        // trial fires no `ValueChanged` for it (the user set a formula, not a value).
        if (!formulaCommit && !Object.is(previousValue, newValue)) sheet._emit(Events.ValueChanged, { sheet, sheetName: sheet.name(), row, col, oldValue: previousValue, newValue });
        sheet.resumeCalcService();
        if (!isUndo && !formulaCommit && options.autoFormat !== false) {
          // TASK 138 (`e-type-*-commit`): the trial's second write — the cell's automatic number
          // format taken from the committed text — announced as a further `CellChanged`.
          // TASK 139 (`g1.editCell_number` vs `g1.editCell_value`/`ui.type_enter`): the trial writes
          // that marker only for a TEXT commit, so a command-level number leaves the cell style-free.
          // TASK 155 item 1 (`c-trial` probe): `autoFormat:false` writes no marker either.
          options._autoFormatted = writeAutoFormatter(sheet, row, col, typeof options.editText === 'string' ? options.editText : textForFormat, newValue);
        }
        if (!isUndo && sheet.getDataValidator(row, col) && !sheet.isValid(row, col, newValue))
          sheet._emit(Events.ValidationError, { sheet, sheetName: sheet.name(), row, col, validator: sheet.getDataValidator(row, col), value: newValue });
      } finally {
        sheet.resumeCalcService();
      }
      return true;
    },
  },
  expandColumnOutline: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      if (!sheet) return false;
      const index = num(options.index), level = num(options.level);
      if (index === undefined && level === undefined) return false;
      return outlineExpand(sheet.columnOutlines, index, level, isUndo, options);
    },
  },
  expandColumnOutlineForLevel: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      const level = num(options.level);
      if (!sheet || level === undefined) return false;
      return outlineExpand(sheet.columnOutlines, undefined, level, isUndo, options);
    },
  },
  expandRowOutline: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      if (!sheet) return false;
      const index = num(options.index), level = num(options.level);
      if (index === undefined && level === undefined) return false;
      return outlineExpand(sheet.rowOutlines, index, level, isUndo, options);
    },
  },
  expandRowOutlineForLevel: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      const level = num(options.level);
      if (!sheet || level === undefined) return false;
      return outlineExpand(sheet.rowOutlines, undefined, level, isUndo, options);
    },
  },
  fill: {
    canUndo: true,
    execute(context, options, isUndo) {
      const wb = context as Workbook, sheet = sheetAt(wb, options);
      if (!sheet || !isRange(options.startRange) || !isRange(options.fillRange)) return undefined; // trial: null without Range instances
      const start = options.startRange, fill = options.fillRange;
      // TASK 139 (battery `g1.fill_copy_down`/`g1.fill_series_down`/`g1.fill_no_type`, official
      // probes): the trial `fill` command selects the start∪fill bounding box on execute/redo and
      // the start range on undo; model cells change only for a documented AutoFillType value
      // (copyCells/fillSeries/fillFormattingOnly/fillWithoutFormatting/clearValues) — `auto` or an
      // absent type records the undo step without touching values.
      const unionRow = Math.min(start.row, fill.row), unionCol = Math.min(start.col, fill.col);
      const unionRowCount = Math.max(start.row + start.rowCount, fill.row + fill.rowCount) - unionRow;
      const unionColCount = Math.max(start.col + start.colCount, fill.col + fill.colCount) - unionCol;
      if (isUndo) {
        const restored = withUndoSnapshot(wb, options, true, [sheet], [[start.row, start.col, start.rowCount, start.colCount]], () => true);
        if (restored) sheet.setSelection(start.row, start.col, start.rowCount, start.colCount);
        return restored;
      }
      const rawType = options.autoFillType;
      const autoFillType = typeof rawType === 'number' && rawType >= 0 && rawType <= 4 ? rawType : null;
      const overlaps = fill.row < start.row + start.rowCount && start.row < fill.row + fill.rowCount
        && fill.col < start.col + start.colCount && start.col < fill.col + fill.colCount;
      // TASK 139 (battery `g1.fill_clear_values_type`, official `after.dBase` selection-free):
      // the trial does NOT extend the selection for a clearValues fill — only for fills that
      // write cells (copyCells/fillSeries/formatting variants) and for auto/absent types.
      if (autoFillType !== 4) sheet.setSelection(unionRow, unionCol, unionRowCount, unionColCount);
      if (overlaps)
        // Trial probe `cmd:fill-range`: a fill range overlapping the start range changes nothing and returns true.
        return withUndoSnapshot(wb, options, isUndo, [sheet], [[start.row, start.col, start.rowCount, start.colCount]], () => true);
      const rawDirection = options.fillDirection;
      const vertical = typeof rawDirection === 'number' ? rawDirection === 2 || rawDirection === 3
        : fill.row !== start.row; // direction omitted: the fillRange geometry picks the axis (battery `g1.fill_up`)
      return withUndoSnapshot(wb, options, isUndo, [sheet], [[start.row, start.col, start.rowCount, start.colCount], [fill.row, fill.col, fill.rowCount, fill.colCount]], () => {
        const area = sheet.areas.get(VIEW);
        if (!area) return false;
        const mod = (v: number, m: number) => ((v % m) + m) % m;
        // fillSeries (1): one detected series per start line along the fill axis (battery
        // `g1.fill_series_down`: values {1,2} extended to 3,4,5).
        const seriesLines = new Map<number, ReturnType<typeof detectFillSeries>>();
        // TASK 139b (probe `.probe/t139b/fill-official.json` `withoutFormatting`: start {1,2} fills
        // 3,4,5): `fillWithoutFormatting` runs the same series detection as `fillSeries` — it only
        // drops the style copy.
        if (autoFillType === 1 || autoFillType === 3) {
          if (vertical)
            for (let c = 0; c < start.colCount; c++) {
              const line: unknown[] = [];
              let hasFormula = false;
              for (let r = 0; r < start.rowCount; r++) {
                const cell = area.cells.get(start.row + r, start.col + c);
                line.push(cell?.value);
                if (cell && typeof cell.formula === 'string') hasFormula = true;
              }
              seriesLines.set(start.col + c, hasFormula ? null : detectFillSeries(line));
            }
          else
            for (let r = 0; r < start.rowCount; r++) {
              const line: unknown[] = [];
              let hasFormula = false;
              for (let c = 0; c < start.colCount; c++) {
                const cell = area.cells.get(start.row + r, start.col + c);
                line.push(cell?.value);
                if (cell && typeof cell.formula === 'string') hasFormula = true;
              }
              seriesLines.set(start.row + r, hasFormula ? null : detectFillSeries(line));
            }
        }
        for (let r = 0; r < fill.rowCount; r++) {
          for (let c = 0; c < fill.colCount; c++) {
            const row = fill.row + r, col = fill.col + c;
            if (autoFillType === null) continue; // auto/absent: selection + undo record only
            if (autoFillType === 4) { clearCell(sheet, row, col, true, false); continue; } // clearValues
            const sourceRow = start.row + mod(row - start.row, Math.max(1, start.rowCount));
            const sourceCol = start.col + mod(col - start.col, Math.max(1, start.colCount));
            const source = area.cells.get(sourceRow, sourceCol);
            if (autoFillType === 2) { // fillFormattingOnly: styles only, values untouched
              // TASK 139b (probe `.probe/t139b/fill-official.json` `formattingOnly`): the trial writes
              // the source's RESOLVED style (TASK 138's fill rule) even when it stores no own style.
              if (source) {
                const targetCell = area.cells.get(row, col) ?? {};
                targetCell.style = resolvedStyleForCopy(sheet, sourceRow, sourceCol);
                area.cells.set(row, col, targetCell);
              }
              continue;
            }
            const series = autoFillType === 1 || autoFillType === 3 ? seriesLines.get(vertical ? start.col + mod(col - start.col, Math.max(1, start.colCount)) : start.row + mod(row - start.row, Math.max(1, start.rowCount))) : null;
            if (series) {
              sheet.setFormula(row, col, null);
              sheet.setValue(row, col, series.at(vertical ? row - start.row : col - start.col) ?? null);
              // TASK 139 (battery `g1.fill_series_down`, official `defaultData.2..4 = {}`): the
              // trial materialises an empty default-data node for every row a vertical series fill
              // writes; the nodes serialize as `defaultData[row]` and survive the fill's undo.
              if (vertical) (area.rowDefaults ??= new Map()).set(row, area.rowDefaults!.get(row) ?? {});
              if (source && autoFillType === 1) {
                // TASK 139b (probe `fill-official.json` `fillSeries`): same resolved-style rule as the
                // keyboard fill (TASK 138) — the trial copies what the source paints with.
                // `fillWithoutFormatting` (3) keeps the series values but writes no style (probe `withoutFormatting`).
                const targetCell = area.cells.get(row, col) ?? {};
                targetCell.style = resolvedStyleForCopy(sheet, sourceRow, sourceCol);
                area.cells.set(row, col, targetCell);
              }
              continue;
            }
            if (!source) { clearCell(sheet, row, col, true, autoFillType === 0); continue; }
            // copyCells (0) / fillWithoutFormatting (3): value + formula; copyCells also styles.
            sheet.setValue(row, col, source.value ?? null);
            // The fill source is a STORED canonical formula: replay it through the canonical
            // channel so an active calc language package does not re-read `,` as decimal comma.
            if (typeof source.formula === 'string') sheet._setFormula(row, col, source.formula);
            else sheet.setFormula(row, col, null);
            if (autoFillType === 0) {
              // TASK 139b (probe `fill-official.json` `copyCells`/`copyCellsRowStyle`, battery
              // `g1.fill_copy_down`/`g1.fill_up`): the trial copies the source's RESOLVED style.
              const targetCell = area.cells.get(row, col) ?? {};
              targetCell.style = resolvedStyleForCopy(sheet, sourceRow, sourceCol);
              area.cells.set(row, col, targetCell);
            }
          }
        }
        return true;
      });
    },
  },
  moveFloatingObjects: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      if (!sheet) return false;
      const names = options.floatingObjects as string[] | undefined;
      const offsetX = num(options.offsetX), offsetY = num(options.offsetY);
      if (isUndo) {
        for (const [name, x, y] of (options._positions as [string, number, number][]) || []) {
          const item = sheet.floatingObjects.get(name);
          if (item) { item.x(x); item.y(y); }
        }
        // TASK 139 (battery `g3.shape_move_cmd`, official u1 `sel: 0` + selections missing in
        // `u1.vb`): the trial clears the cell selection on undo and restores it on redo.
        floatingUndoSelection(sheet);
        return true;
      }
      if (!Array.isArray(names) || !names.length || offsetX === undefined || offsetY === undefined) return false;
      const positions: [string, number, number][] = [];
      let moved = false;
      for (const name of names) {
        const item = sheet.floatingObjects.get(name);
        if (!item) continue;
        positions.push([name, Number(item.x()), Number(item.y())]);
        item.x(Number(item.x()) + offsetX);
        item.y(Number(item.y()) + offsetY);
        moved = true;
      }
      if (!moved) return false;
      options._positions = positions;
      return true;
    },
  },
  moveSheet: {
    canUndo: false,
    execute(context, options) {
      const wb = context as Workbook;
      const targetIndex = num(options.targetIndex);
      const sheet = wb.getSheetFromName(String(options.sheetName));
      if (!sheet || targetIndex === undefined) return false;
      return wb.changeSheetIndex(sheet.name(), Math.max(0, Math.min(wb.getSheetCount() - 1, targetIndex)));
    },
  },
  moveToNextCell: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      if (!sheet) return false;
      if (sheet.isEditing()) sheet.endEdit();
      navigateActive(sheet, 0, 1);
      return true;
    },
  },
  moveToNextCellThenControl: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      if (!sheet) return false;
      if (sheet.isEditing()) sheet.endEdit();
      navigateActive(sheet, 0, 1);
      return true; // trial isolated value: true (probe `cmd:isolated`)
    },
  },
  moveToPreviousCell: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      if (!sheet) return false;
      if (sheet.isEditing()) sheet.endEdit();
      navigateActive(sheet, 0, -1);
      return true;
    },
  },
  moveToPreviousCellThenControl: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      if (!sheet) return false;
      if (sheet.isEditing()) sheet.endEdit();
      navigateActive(sheet, 0, -1);
      return { ignoreCancelDefault: true }; // trial isolated value (probe `cmd:isolated`)
    },
  },
  navigationBottom: { canUndo: false, execute: (c, o) => edge(c, o, 'bottom', false) },
  navigationDown: { canUndo: false, execute: (c, o) => step(c, o, 1, 0, false) },
  navigationEnd: { canUndo: false, execute: (c, o) => edge(c, o, 'end', false) },
  navigationEnd2: { canUndo: false, execute: (c, o) => edge(c, o, 'edge-right', false) },
  navigationFirst: { canUndo: false, execute: (c, o) => edge(c, o, 'first', false) },
  navigationHome: { canUndo: false, execute: (c, o) => edge(c, o, 'home', false) },
  navigationHome2: { canUndo: false, execute: (c, o) => edge(c, o, 'edge-up', false) },
  navigationLast: { canUndo: false, execute: (c, o) => edge(c, o, 'last', false) },
  navigationLeft: { canUndo: false, execute: (c, o) => step(c, o, 0, -1, false) },
  navigationNextSheet: {
    canUndo: false,
    execute(context, _options) {
      const wb = context as Workbook;
      const index = wb.getActiveSheetIndex();
      if (index >= wb.getSheetCount() - 1) return undefined; // trial: null when there is no next sheet
      wb.setActiveSheetIndex(index + 1);
      return undefined;
    },
  },
  navigationPageDown: { canUndo: false, execute: (c, o) => page(c, o, 1, false) },
  navigationPageUp: { canUndo: false, execute: (c, o) => page(c, o, -1, false) },
  navigationPreviousSheet: {
    canUndo: false,
    execute(context, _options) {
      const wb = context as Workbook;
      const index = wb.getActiveSheetIndex();
      if (index <= 0) return undefined; // trial: null when there is no previous sheet
      wb.setActiveSheetIndex(index - 1);
      return undefined;
    },
  },
  navigationRight: { canUndo: false, execute: (c, o) => step(c, o, 0, 1, false) },
  navigationTop: { canUndo: false, execute: (c, o) => edge(c, o, 'top', false) },
  navigationUp: { canUndo: false, execute: (c, o) => step(c, o, -1, 0, false) },
  openCalculator: editorCommand('openCalculator'),
  openColorPicker: editorCommand('openColorPicker'),
  openDateTimePicker: editorCommand('openDateTimePicker'),
  openList: editorCommand('openList'),
  openMonthPicker: editorCommand('openMonthPicker'),
  openMultiColumn: editorCommand('openMultiColumn'),
  openPasteSpecialDialog: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      const view = sheet?._view() as { interaction?: { clipboard?: unknown } } | undefined;
      return view?.interaction?.clipboard !== undefined; // trial: false with an empty clipboard
    },
  },
  openSlider: editorCommand('openSlider'),
  openTimePicker: editorCommand('openTimePicker'),
  openUrl: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      if (!sheet) return false;
      const row = num(options.row) ?? sheet.getActiveRowIndex();
      const col = num(options.col) ?? sheet.getActiveColumnIndex();
      const link = sheet.getHyperlink(row, col) as { url?: string } | null | undefined;
      if (!link?.url) return false; // trial: false when the active cell has no hyperlink
      if (typeof window !== 'undefined') window.open(link.url, '_blank');
      return true;
    },
  },
  openWorkflowList: editorCommand('openWorkflowList'),
  outlineColumn: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      const index = num(options.index), count = num(options.count);
      if (!sheet || index === undefined || count === undefined || count <= 0) return false;
      if (isUndo) return outlineRestoreLevels(sheet.columnOutlines, options);
      options._levels = outlineLevels(sheet.columnOutlines, index, count);
      sheet.columnOutlines.group(index, count);
      return true;
    },
  },
  outlineRow: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      const index = num(options.index), count = num(options.count);
      if (!sheet || index === undefined || count === undefined || count <= 0) return false;
      if (isUndo) return outlineRestoreLevels(sheet.rowOutlines, options);
      options._levels = outlineLevels(sheet.rowOutlines, index, count);
      sheet.rowOutlines.group(index, count);
      return true; // trial: true with { index, count } (probe `cmd:outline-forms2`)
    },
  },
  paste: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      if (!sheet) return false;
      // Trial observation (`cmd:copy-paste-sel`, `cmd:paste` variants): `paste`
      // runs but pastes nothing on its own (the trial's clipboard state lives in
      // its UI copy flow). Our clipboard UX goes through the DOM copy/paste
      // handlers and the context-menu paste paths.
      return undefined;
    },
  },
  pasteFloatingObjects: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      if (!sheet) return false;
      if (isUndo) {
        for (const name of (options._added as string[]) || []) sheet.floatingObjects.remove(name);
        floatingUndoSelection(sheet);
        return true;
      }
      const store = floatingClipboard.get(sheet.parent as Workbook);
      if (!store?.length) return false; // trial: false with an empty floating clipboard
      const names: string[] = [];
      for (const data of store) {
        const copy = readdFloating(sheet, { ...data, name: uniqueFloatingName(sheet, String(data.name)) });
        if (copy) names.push(String(copy.name()));
      }
      options._added = names;
      return names.length > 0;
    },
  },
  redo: {
    canUndo: false,
    execute(context) {
      (context as Workbook).undoManager().redo();
      return true; // trial: true even with an empty history (probe `cmd:undo-redo-solo`)
    },
  },
  removeColumnOutline: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      const index = num(options.index), count = num(options.count);
      if (!sheet || index === undefined || count === undefined || count <= 0) return false;
      return outlineRemove(sheet.columnOutlines, index, count, isUndo, options);
    },
  },
  removeRowOutline: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      const index = num(options.index), count = num(options.count);
      if (!sheet || index === undefined || count === undefined || count <= 0) return false; // trial: false without `count`
      return outlineRemove(sheet.rowOutlines, index, count, isUndo, options);
    },
  },
  renameSheet: {
    canUndo: true,
    execute(context, options, isUndo) {
      const wb = context as Workbook;
      const previous = options._renamed as [string, string] | undefined;
      if (isUndo && previous) { wb.getSheetFromName(previous[1])?.name(previous[0]); return true; }
      const sheet = wb.getSheetFromName(String(options.sheetName));
      const name = options.name;
      if (!sheet || typeof name !== 'string' || !name || wb.getSheetFromName(name) !== undefined) return false;
      options._renamed = [sheet.name(), name];
      sheet.name(name);
      return true; // trial: true with { sheetName, name } (probe `cmd:rename-forms`)
    },
  },
  // --- ReportSheet (Spread Reports) commands ---------------------------------
  // The trial registers these for the report add-on; our core bundles ReportSheet,
  // so they run against report sheets (like `DefineColumn` does for TableSheet)
  // and report `false` for everything else (d.ts: execute(context, options, isUndo)).
  ReportChartPreviewVisible: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = reportAt(context, options);
      if (!sheet) return false;
      const row = num(options.row) ?? sheet.getActiveRowIndex();
      const col = num(options.col) ?? sheet.getActiveColumnIndex();
      if (isUndo) {
        if (typeof options._previousVisible !== 'boolean') return false;
        sheet._chartPreviewVisible(row, col, options._previousVisible);
        return true;
      }
      options._previousVisible = sheet._chartPreviewVisible(row, col);
      const visible = typeof options.visible === 'boolean' ? options.visible : !options._previousVisible;
      sheet._chartPreviewVisible(row, col, visible);
      return true;
    },
  },
  ReportCollapseButtonToggle: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = reportAt(context, options);
      if (!sheet) return false;
      const row = num(options.row) ?? sheet.getActiveRowIndex();
      const col = num(options.col) ?? sheet.getActiveColumnIndex();
      if (isUndo) {
        if (typeof options._previousVisible !== 'boolean') return false;
        sheet._collapseButtonVisible(row, col, options._previousVisible);
        return true;
      }
      options._previousVisible = sheet._collapseButtonVisible(row, col);
      sheet._collapseButtonVisible(row, col, !options._previousVisible);
      return true;
    },
  },
  reportSheetAddRecord: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = reportAt(context, options);
      if (!sheet) return false;
      if (isUndo) {
        const state = options._reportState as { json: Record<string, unknown>; changes: unknown } | undefined;
        if (!state) return false;
        sheet._restoreUndoState(state);
        return true;
      }
      const row = num(options.activeRow) ?? sheet.getActiveRowIndex();
      const col = num(options.activeCol) ?? sheet.getActiveColumnIndex();
      if (!sheet._hasRecordCell(row, col)) return false;
      options._reportState = sheet._undoState();
      sheet.addRecordAt(row, col);
      return true;
    },
  },
  reportSheetDeleteRecord: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = reportAt(context, options);
      if (!sheet) return false;
      if (isUndo) {
        const state = options._reportState as { json: Record<string, unknown>; changes: unknown } | undefined;
        if (!state) return false;
        sheet._restoreUndoState(state);
        return true;
      }
      const row = num(options.activeRow) ?? sheet.getActiveRowIndex();
      const col = num(options.activeCol) ?? sheet.getActiveColumnIndex();
      if (!sheet._hasRecordCell(row, col)) return false;
      options._reportState = sheet._undoState();
      sheet.deleteRecordAt(row, col);
      return true;
    },
  },
  reportSheetResetCellValue: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = reportAt(context, options);
      if (!sheet) return false;
      if (isUndo) {
        for (const entry of (options._resetValues as { row: number; col: number; value: unknown }[]) || [])
          sheet.updateCellValue(entry.row, entry.col, entry.value);
        return true;
      }
      const cells = reportSelectionCells(sheet, options.selections);
      if (!cells.length) return false;
      const saved: { row: number; col: number; value: unknown }[] = [];
      for (const [row, col] of cells) {
        const value = sheet.getValue(row, col);
        sheet.resetCellValue(row, col);
        if (!Object.is(value, sheet.getValue(row, col))) saved.push({ row, col, value });
      }
      options._resetValues = saved;
      return true;
    },
  },
  reportSheetSubmit: {
    canUndo: false,
    execute(context, options) {
      const sheet = reportAt(context, options);
      if (!sheet) return false;
      sheet.submit();
      return true;
    },
  },
  reportSheetRegenerateReport: {
    canUndo: false,
    execute(context, options) {
      const sheet = reportAt(context, options);
      if (!sheet) return false;
      sheet.regenerateReport();
      return true;
    },
  },
  reportSheetCollapseAll: {
    canUndo: true,
    execute(context, options, isUndo) {
      return reportSetCollapseAll(context, options, isUndo, true);
    },
  },
  reportSheetExpandAll: {
    canUndo: true,
    execute(context, options, isUndo) {
      return reportSetCollapseAll(context, options, isUndo, false);
    },
  },
  resizeColumn: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      const size = num(options.size);
      const columns = Array.isArray(options.columns) ? (options.columns as { firstCol?: number; lastCol?: number }[]) : [];
      if (!sheet || size === undefined || size < 0 || !columns.length) return false;
      // TASK 139 (battery `g2.resizeRow_rowForm`: the trial ignores a `{col}`/`{row}` entry
      // and returns false — the documented span form `{firstCol, lastCol}` is required).
      const entries: number[] = [];
      for (const entry of columns) {
        const first = num(entry?.firstCol);
        if (first === undefined) continue;
        const last = num(entry?.lastCol) ?? first;
        for (let col = first; col <= last; col++) entries.push(col);
      }
      if (!entries.length) return false;
      if (isUndo) {
        if (options._sizes) restoreAxisSizes(sheet, options._sizes as [number, number | undefined][], 'col');
        return true;
      }
      options._sizes = saveAxisSizes(sheet, entries, 'col');
      for (const col of entries) sheet.setColumnWidth(col, size);
      return true;
    },
  },
  resizeFloatingObjects: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      if (!sheet) return false;
      if (isUndo) {
        for (const [name, w, h, x, y] of (options._sizes as [string, number, number, number, number][]) || []) {
          const item = sheet.floatingObjects.get(name);
          if (item) { item.x(x); item.y(y); item.width(w); item.height(h); }
        }
        floatingUndoSelection(sheet);
        return true;
      }
      const names = options.floatingObjects as string[] | undefined;
      if (!Array.isArray(names) || !names.length) return false;
      // TASK 139 (battery `g3.shape_resize_cmd` + trial probe): the documented option shape is
      // `{offsetX, offsetY, offsetWidth, offsetHeight}` (DELTA resize). The trial guards the move
      // offsets but applies the size offsets unguarded — a resize dispatched without
      // offsetWidth/offsetHeight leaves the object with NaN width/height and clamps its end
      // anchors to the last cell of the layout (probe: `endRow 199/endRowOffset 20`,
      // `endColumn 19/endColumnOffset 62` on a default 200x20 sheet).
      const offsetX = num(options.offsetX), offsetY = num(options.offsetY);
      const offsetWidth = num(options.offsetWidth), offsetHeight = num(options.offsetHeight);
      const sizes: [string, number, number, number, number][] = [];
      for (const name of names) {
        const item = sheet.floatingObjects.get(name);
        if (!item) continue;
        sizes.push([name, Number(item.width()), Number(item.height()), Number(item.x()), Number(item.y())]);
        if (offsetX !== undefined) item.x(Number(item.x()) + offsetX);
        if (offsetY !== undefined) item.y(Number(item.y()) + offsetY);
        item.width(Number(item.width()) + (offsetWidth ?? Number.NaN));
        item.height(Number(item.height()) + (offsetHeight ?? Number.NaN));
      }
      if (!sizes.length) return false;
      options._sizes = sizes;
      return true;
    },
  },
  resizeRow: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      const size = num(options.size);
      const rows = Array.isArray(options.rows) ? (options.rows as { firstRow?: number; lastRow?: number }[]) : [];
      if (!sheet || size === undefined || size < 0 || !rows.length) return false;
      const entries: number[] = [];
      for (const entry of rows) {
        const first = num(entry?.firstRow);
        if (first === undefined) continue;
        const last = num(entry?.lastRow) ?? first;
        for (let row = first; row <= last; row++) entries.push(row);
      }
      if (!entries.length) return false;
      if (isUndo) {
        if (options._sizes) restoreAxisSizes(sheet, options._sizes as [number, number | undefined][], 'row');
        return true;
      }
      options._sizes = saveAxisSizes(sheet, entries, 'row');
      for (const row of entries) sheet.setRowHeight(row, size);
      return true;
    },
  },
  selectionBottom: { canUndo: false, execute: (c, o) => edge(c, o, 'bottom', true) },
  selectionDown: { canUndo: false, execute: (c, o) => step(c, o, 1, 0, true) },
  selectionEnd: { canUndo: false, execute: (c, o) => edge(c, o, 'end', true) },
  selectionFirst: { canUndo: false, execute: (c, o) => edge(c, o, 'first', true) },
  selectionHome: { canUndo: false, execute: (c, o) => edge(c, o, 'home', true) },
  selectionLast: { canUndo: false, execute: (c, o) => edge(c, o, 'last', true) },
  selectionLeft: { canUndo: false, execute: (c, o) => step(c, o, 0, -1, true) },
  selectionPageDown: { canUndo: false, execute: (c, o) => page(c, o, 1, true) },
  selectionPageUp: { canUndo: false, execute: (c, o) => page(c, o, -1, true) },
  selectionRight: { canUndo: false, execute: (c, o) => step(c, o, 0, 1, true) },
  selectionTop: { canUndo: false, execute: (c, o) => edge(c, o, 'top', true) },
  selectionUp: { canUndo: false, execute: (c, o) => step(c, o, -1, 0, true) },
  selectNextControl: {
    canUndo: false,
    execute(context, options) {
      // Trial probes: `cmd:isolated` (interactive, control chain present) ->
      // `{ ignoreCancelDefault: true }`; `wb:nextcontrol-cmd` (a
      // `Workbook.nextControl` element was focused) -> `{ ignoreCancelDefault:
      // false }`; `wb:ctrl-plain` (no control anywhere) -> `{
      // ignoreCancelDefault: true }`.
      return { ignoreCancelDefault: !focusControl(context as Workbook, options, 1) };
    },
  },
  selectPreviousControl: {
    canUndo: false,
    execute(context, options) {
      return { ignoreCancelDefault: !focusControl(context as Workbook, options, -1) };
    },
  },
  splitResizeColumn: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      const size = num(options.size);
      const columns = Array.isArray(options.columns) ? (options.columns as { col?: number }[]) : [];
      if (!sheet || size === undefined || !columns.length) return undefined; // trial: null without the option set
      return commandConstants.resizeColumn.execute?.(context, options, isUndo) ?? true;
    },
  },
  splitResizeRow: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      const size = num(options.size);
      const rows = Array.isArray(options.rows) ? (options.rows as { row?: number }[]) : [];
      if (!sheet || size === undefined || !rows.length) return undefined; // trial: null without the option set
      return commandConstants.resizeRow.execute?.(context, options, isUndo) ?? true;
    },
  },
  startEdit: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      if (!sheet) return false;
      const view = sheet._view() as { interaction?: { startEdit: (selectAll?: boolean) => void } } | undefined;
      if (view?.interaction) view.interaction.startEdit();
      else sheet.setSelection(sheet.getActiveRowIndex(), sheet.getActiveColumnIndex(), 1, 1);
      return true; // trial: true even with no UI edit
    },
  },
  tableDeleteColumns: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      const table = findTable(sheet, options.tableName);
      const col = num(options.col) ?? num(options.column);
      const count = num(options.count);
      if (!sheet || !table || col === undefined || count === undefined || count <= 0) return false;
      if (col <= table.range().col) return false; // trial-style guard: keep the first table column
      if (isUndo) {
        // TASK 139 (battery `g3.tableDeleteColumns_cmd`, official `u1` fully restoring the
        // column): the trial's undo re-inserts the columns and replays their cells directly —
        // calling the public `insertColumns` at the same index would fail its bounds check
        // (the deleted index no longer names an existing column), so the command snapshots
        // the affected cells and restores them after the insert.
        const state = options._undoColumns as { amount: number; cells: { row: number; col: number; value?: unknown; formula?: string; style?: unknown }[] } | undefined;
        if (!state) return false;
        const dataCount = table.dataRange().colCount;
        try {
          if (col < dataCount) table.insertColumns(col, state.amount);
          else table.insertColumns(Math.max(0, dataCount - 1), state.amount, true);
          for (const cell of state.cells) {
            if (typeof cell.formula === 'string') sheet._setFormula(cell.row, cell.col, cell.formula);
            else if (cell.value !== undefined) sheet.setValue(cell.row, cell.col, cell.value);
            if (cell.style instanceof Style) sheet.setStyle(cell.row, cell.col, (cell.style as Style).clone());
          }
          table._syncNamesFromHeader();
        } catch { return false; }
        // TASK 139 (battery `g3.tableDeleteColumns_cmd`, official `u1.vb`:
        // `tables.0.rowFilter.sortInfo {} added`): the trial's undo of this command leaves an
        // empty sort record on the table filter — the only residue that makes its
        // `undoRestores` false. Mirror the observable artifact.
        (table.filter as unknown as { sort?: unknown }).sort = {};
        return true;
      }
      const header = table.headerIndex();
      const rowStart = header >= 0 ? header : table.row;
      const rowEnd = rowStart + table.rowCount + (header >= 0 ? 1 : 0) - 1;
      const snapshot: { row: number; col: number; value?: unknown; formula?: string; style?: unknown }[] = [];
      const area = sheet.areas.get(VIEW);
      for (let row = rowStart; row <= rowEnd; row++)
        for (let offset = 0; offset < count; offset++) {
          const cell = area?.cells.get(row, table.col + col + offset);
          if (!cell) continue;
          snapshot.push({ row, col: table.col + col + offset, ...(cell.value !== undefined ? { value: cell.value } : {}), ...(typeof cell.formula === 'string' ? { formula: cell.formula } : {}), ...(cell.style !== undefined ? { style: cell.style } : {}) });
        }
      try {
        table.deleteColumns(col, count);
      } catch { return false; }
      options._undoColumns = { amount: count, cells: snapshot };
      return true; // trial: true with { tableName, col, count } (probe `cmd:table-ops2`)
    },
  },
  tableDeleteRows: {
    canUndo: true,
    execute(context, options) {
      // Trial probes `cmd:delete-rows-fresh`/`cmd:delete-rows-variants`: the trial core
      // returned `false` for every probed option shape ({ row, count }, { rows:[...], count },
      // header/last-row variants, with and without selection) on plain range tables - the
      // command needs its UI-internal state. We mirror the observable outcome; row removal
      // for regular tables goes through `Worksheet.deleteRows` and the context-menu paths.
      const sheet = sheetAt(context as Workbook, options);
      const table = findTable(sheet, options.tableName);
      if (!table) return false;
      return false;
    },
  },
  tableInsertColumns: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      const table = findTable(sheet, options.tableName);
      const col = num(options.col) ?? num(options.column);
      const count = num(options.count);
      if (!table || col === undefined || count === undefined || count <= 0) return false;
      try {
        if (isUndo) { table.deleteColumns(col, count); return true; }
        table.insertColumns(col, count);
      } catch { return false; } // trial: false (no throw) for out-of-range requests
      return true; // trial: true (probe `cmd:table-ops2`)
    },
  },
  tableInsertRows: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      const table = findTable(sheet, options.tableName);
      const row = num(options.row);
      const count = num(options.count);
      if (!table || row === undefined || count === undefined || count <= 0) return false;
      // TASK 139 (battery `g3.tableInsertRows_cmd`, official `dataTable.1/2 (missing)` +
      // `dataTable.3/4 = {1,2}/{3,4}`): the command's `row` is the table-relative row INCLUDING
      // the header row (row 1 inserts at the first data row, shifting the sheet rows from there),
      // not the data-row index — convert to the Table class's data-relative index.
      const dataRow = row - (table.options.showHeader ? 1 : 0);
      try {
        if (isUndo) { table.deleteRows(dataRow, count); return true; }
        table.insertRows(dataRow, count);
      } catch { return false; } // trial: false (no throw) for out-of-range requests
      return true; // trial: true and the table range grows by `count` (probe `cmd:table-ops2`)
    },
  },
  tableResize: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      const table = findTable(sheet, options.tableName);
      if (!sheet || !table || !isRange(options.resizeToRange)) return false;
      // TASK 139 (battery `g3.tableResize_cmd`, official exec=true/recorded): the trial resizes
      // through the public `tables.resize` path; undo re-applies the remembered range.
      const before = table.range();
      const previous = options._beforeRange as Range | undefined;
      if (isUndo) {
        if (!previous) return false;
        sheet.tables.resize(table as never, previous);
        return true;
      }
      options._beforeRange = new Range(before.row, before.col, before.rowCount, before.colCount);
      sheet.tables.resize(table as never, options.resizeToRange);
      return true;
    },
  },
  tableSubmitChanges: {
    canUndo: false,
    execute(context, options) {
      const sheet = sheetAt(context as Workbook, options);
      const submit = (sheet as { submitChanges?: () => Promise<void> } | undefined)?.submitChanges;
      if (typeof submit !== 'function' || typeof (sheet as { setDataView?: unknown }).setDataView !== 'function') return false;
      void submit();
      return true;
    },
  },
  undo: {
    canUndo: false,
    execute(context) {
      (context as Workbook).undoManager().undo();
      return true; // trial: true even with an empty history (probe `cmd:undo-redo-solo`)
    },
  },
  zoom: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context as Workbook, options);
      const factor = num(options.zoomFactor);
      if (!sheet || factor === undefined || factor <= 0) return false;
      if (isUndo) { sheet.zoom(Number(options._previousZoom)); return true; }
      options._previousZoom = sheet.zoom();
      sheet.zoom(factor);
      return true; // trial: true and the zoom factor is applied (probe `cmd:isolated`)
    },
  },
};

// --- shared command helpers -------------------------------------------------

const floatingClipboard = new WeakMap<Workbook, Record<string, unknown>[]>();

function uniqueFloatingName(sheet: Worksheet, base: string): string {
  // TASK 139 (battery `g3.shape_dragCopy_named` + trial probe: copies of 'shape1' come back as
  // 'FloatingObject1', then 'FloatingObject2' — a sheet-wide sequence, independent of the source name).
  void base;
  let name = 'FloatingObject1';
  for (let n = 1; sheet.floatingObjects.get(name); n++) name = `FloatingObject${n}`;
  return name;
}

function readdFloating(sheet: Worksheet, data: Record<string, unknown>): FloatingObject | undefined {
  const item = data.src !== undefined
    ? new Picture(String(data.name), String(data.src), Number(data.x), Number(data.y), Number(data.width), Number(data.height))
    : new FloatingObject(String(data.name), Number(data.x), Number(data.y), Number(data.width), Number(data.height));
  item.fromJSON(data as never);
  sheet.floatingObjects.add(item);
  return item;
}

function findTable(sheet: Worksheet | undefined, name: unknown) {
  if (!sheet || typeof name !== 'string') return undefined;
  return sheet.tables.findByName(name) ?? undefined;
}

function reportAt(context: unknown, options: CommandOptions): ReportSheet | undefined {
  const sheet = sheetAt(context as Workbook, options);
  return sheet instanceof ReportSheet ? sheet : undefined;
}

/** Existing record cells of a report inside the command's `selections` (whole sheet when absent). */
function reportSelectionCells(sheet: ReportSheet, selections: unknown): [number, number][] {
  const rects = Array.isArray(selections)
    ? selections.filter(isRange).map((r) => [r.row, r.col, Math.max(1, r.rowCount), Math.max(1, r.colCount)] as [number, number, number, number])
    : undefined;
  const out: [number, number][] = [];
  for (const [row, col] of sheet._recordCells())
    if (!rects || rects.some(([r, c, rc, cc]) => row >= r && row < r + rc && col >= c && col < c + cc)) out.push([row, col]);
  return out;
}

/** Collapses/expands every group instance in the selections; records the touched cells for undo. */
function reportSetCollapseAll(context: unknown, options: CommandOptions, isUndo: boolean | undefined, collapse: boolean): boolean {
  const sheet = reportAt(context, options);
  if (!sheet) return false;
  if (isUndo) {
    for (const [row, col] of (options._touched as [number, number][]) || [])
      if (sheet.getCollapseState(row, col) === collapse) sheet.toggleCollapseState(row, col, collapse ? 'Expanded' : 'Collapsed');
    return true;
  }
  const rects = Array.isArray(options.selections)
    ? (options.selections as unknown[]).filter(isRange).map((r) => [r.row, r.col, Math.max(1, r.rowCount), Math.max(1, r.colCount)] as [number, number, number, number])
    : undefined;
  const touched: [number, number][] = [];
  for (const [row, col] of sheet._groupInstances()) {
    if (rects && !rects.some(([r, c, rc, cc]) => row >= r && row < r + rc && col >= c && col < c + cc)) continue;
    if (sheet.getCollapseState(row, col) === collapse) continue;
    sheet.toggleCollapseState(row, col, collapse ? 'Collapsed' : 'Expanded');
    touched.push([row, col]);
  }
  options._touched = touched;
  return true;
}

/**
 * TASK 139 (battery `g2.resizeRow_cmd`/`g2.autoFitColumn_cmd`, official `u1.vb` = no residue):
 * resize/autoFit undo must restore the *stored* size (an index without an explicit record is
 * cleared back to the default), never materialise the default value.
 */
function saveAxisSizes(sheet: Worksheet, indices: number[], axis: 'row' | 'col'): [number, number | undefined][] {
  const layout = axis === 'row' ? sheet._rowLayout(VIEW) : sheet._columnLayout(VIEW);
  return indices.map((i) => [i, layout.getStoredSize(i)]);
}
function restoreAxisSizes(sheet: Worksheet, saved: [number, number | undefined][], axis: 'row' | 'col'): void {
  const layout = axis === 'row' ? sheet._rowLayout(VIEW) : sheet._columnLayout(VIEW);
  for (const [index, size] of saved) {
    if (size === undefined) layout.clearSize(index);
    else layout.setSize(index, size);
  }
  sheet.invalidateLayout();
}
/**
 * TASK 139 (batteries `g3.shape_resize_cmd`/`g3.shape_dragCopy_named` official `u1`
 * `selections.0 (missing)` + `selections.length 0`, `r1` selection-free): the trial's floating-object
 * commands wipe the cell selection on undo and LEAVE it wiped on redo. (Round 1 read "restore on
 * redo" from a cross-case-contaminated page, where the trial had already lost the selection.)
 */
function floatingUndoSelection(sheet: Worksheet): void {
  sheet.clearSelection();
}

function sameRect(fromRow: number, fromColumn: number, toRow: number, toColumn: number, rowCount: number, colCount: number): boolean {
  return fromRow === toRow && fromColumn === toColumn && rowCount > 0 && colCount > 0;
}


/**
 * Commands whose trial `canUndo` is `false` but which the trial still records
 * into its undo manager (probe `cmd:clear-undo`: `execute({cmd:'undo'})`
 * restores a value cleared by the `clear` command): record an explicit
 * cell-state entry so a single undo reverts the change.
 */
function recordManualUndo(
  workbook: Workbook,
  options: CommandOptions,
  apply: () => boolean,
): boolean {
  const names = Array.isArray(options.sheetName) ? options.sheetName : [options.sheetName];
  const states: { sheet: Worksheet; before: Map<string, CellData> }[] = [];
  for (const raw of names) {
    const sheet = typeof raw === 'string' ? workbook.getSheetFromName(raw) : undefined;
    if (sheet) states.push({ sheet, before: captureRect(sheet, 0, 0, sheet.getRowCount(), sheet.getColumnCount()) });
  }
  const applied = apply();
  const changes: UndoArea[] = [];
  for (const { sheet, before } of states) {
    const after = captureRect(sheet, 0, 0, sheet.getRowCount(), sheet.getColumnCount());
    const diff = diffSnapshots(before, after);
    if (diff.length) changes.push({ sheetName: sheet.name(), changes: diff });
  }
  if (changes.length) {
    const manager = workbook.undoManager();
    const entry = {
      options: { ...options },
      undo(): boolean {
        for (const area of changes) {
          const target = workbook.getSheetFromName(area.sheetName);
          if (!target) continue;
          for (const change of area.changes) restoreCell(target, change, true);
        }
        return true;
      },
      redo(): boolean {
        for (const area of changes) {
          const target = workbook.getSheetFromName(area.sheetName);
          if (!target) continue;
          for (const change of area.changes) restoreCell(target, change, false);
        }
        return true;
      },
    };
    if (manager.recording) manager.add(entry);
  }
  return applied;
}

type OutlineHost = { items?: ({ level: number; collapsed?: boolean; viewCollapsed?: boolean } | undefined)[] };

function outlineLevels(outlines: object, index: number, count: number): ([number, number | undefined])[] {
  const items = (outlines as OutlineHost).items || [];
  const out: ([number, number | undefined])[] = [];
  for (let i = index; i < index + count; i++) out.push([i, items[i]?.level]);
  return out;
}

function outlineRestoreLevels(outlines: object, options: CommandOptions): boolean {
  const saved = options._levels as [number, number | undefined][] | undefined;
  if (!saved) return false;
  const items = (outlines as OutlineHost).items || [];
  for (const [index, level] of saved) {
    // TASK 139 (battery `g2.outlineRow_cmd`, official `u1.vb`: items 2..4 come back as
    // `{collapsed:false, level:-1, viewCollapsed:false}` tombstones + `itemsData` info
    // `level:-1`): the trial's undo does NOT delete the entries — it drops them to level -1.
    if (level === undefined) items[index] = { level: -1, collapsed: false, viewCollapsed: false };
    else if (items[index]) items[index].level = level;
  }
  (outlines as { invalidateTree?: () => void; sheet?: { invalidateLayout?: () => void } }).invalidateTree?.();
  (outlines as { sheet?: { invalidateLayout?: () => void } }).sheet?.invalidateLayout?.();
  return true;
}

function outlineRemove(outlines: object, index: number, count: number, isUndo: boolean | undefined, options: CommandOptions): boolean {
  const items = ((outlines as OutlineHost).items || []) as ({ level: number; collapsed?: boolean } | undefined)[];
  const affected: ([number, { level: number; collapsed?: boolean } | undefined])[] = [];
  for (let i = index; i < index + count; i++) if (items[i] !== undefined) affected.push([i, items[i]]);
  if (!affected.length) return false; // trial: false when there is no group at the index
  if (isUndo) {
    const saved = options._removedLevels as [number, { level: number; collapsed?: boolean }][] | undefined;
    if (!saved) return false;
    for (const [i, item] of saved) items[i] = item;
  } else {
    options._removedLevels = affected.map(([i, item]) => [i, item as { level: number; collapsed?: boolean }]);
    for (const [i] of affected) items[i] = undefined;
  }
  (outlines as { invalidateTree?: () => void; sheet?: { invalidateLayout?: () => void } }).invalidateTree?.();
  (outlines as { sheet?: { invalidateLayout?: () => void } }).sheet?.invalidateLayout?.();
  return true;
}

function outlineExpand(outlines: object, index: number | undefined, level: number | undefined, isUndo: boolean | undefined, options: CommandOptions): boolean {
  const items = ((outlines as OutlineHost).items || []) as ({ level: number; collapsed?: boolean } | undefined)[];
  const targets: number[] = [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (!item || !item.collapsed) continue;
    if (index !== undefined && !(i <= index && index < i + 1)) continue;
    if (level !== undefined && item.level !== level) continue;
    targets.push(i);
  }
  if (!targets.length) return false; // trial: false when nothing is collapsed at the index
  if (isUndo) for (const i of (options._expanded as number[]) || []) { if (items[i]) items[i].collapsed = true; }
  else {
    options._expanded = targets;
    for (const i of targets) items[i]!.collapsed = false;
  }
  (outlines as { invalidateTree?: () => void; sheet?: { invalidateLayout?: () => void } }).invalidateTree?.();
  (outlines as { sheet?: { invalidateLayout?: () => void } }).sheet?.invalidateLayout?.();
  return true;
}

function step(context: unknown, options: CommandOptions, rowStep: number, colStep: number, extend: boolean): boolean {
  const sheet = sheetAt(context as Workbook, options);
  if (!sheet) return false;
  return navigateActive(sheet, rowStep, colStep, extend);
}

function page(context: unknown, options: CommandOptions, direction: number, extend: boolean): boolean {
  const sheet = sheetAt(context as Workbook, options);
  if (!sheet) return false;
  const view = sheet._view() as { rows?: { length: number } } | undefined;
  const span = Math.max(1, (view?.rows?.length ?? 16) - 2);
  return navigateActive(sheet, direction * span, 0, extend);
}

function edge(context: unknown, options: CommandOptions, kind: string, extend: boolean): boolean {
  const sheet = sheetAt(context as Workbook, options);
  if (!sheet) return false;
  const base = sheet.getSelections()[0] ?? { row: 0, column: 0, rowCount: 1, colCount: 1 };
  const activeRow = sheet.getActiveRowIndex(), activeCol = sheet.getActiveColumnIndex();
  let row = activeRow, col = activeCol;
  if (kind === 'top') row = 0;
  else if (kind === 'bottom') row = sheet.getRowCount() - 1;
  else if (kind === 'home') col = 0;
  else if (kind === 'end') col = sheet.getColumnCount() - 1;
  else if (kind === 'first') { row = 0; col = 0; }
  else if (kind === 'last') { row = sheet.getRowCount() - 1; col = sheet.getColumnCount() - 1; }
  else if (kind === 'edge-up') row = 0;
  else if (kind === 'edge-right') col = sheet.getColumnCount() - 1;
  if (!extend) { sheet.setSelection(row, col, 1, 1); return true; }
  const rowStart = Math.min(base.row, row), rowEnd = Math.max(base.row + base.rowCount - 1, row);
  const colStart = Math.min(base.col, col), colEnd = Math.max(base.col + base.colCount - 1, col);
  sheet.setSelection(rowStart, colStart, rowEnd - rowStart + 1, colEnd - colStart + 1);
  return true;
}

function focusControl(workbook: Workbook, options: CommandOptions, direction: number): boolean {
  const sheet = sheetAt(workbook, options);
  const view = sheet?._view() as { interaction?: { focusControl?: (direction: number) => boolean | void } } | undefined;
  const handled = view?.interaction?.focusControl?.(direction);
  if (handled) return true;
  return workbook._focusWorkbookControl(direction);
}
