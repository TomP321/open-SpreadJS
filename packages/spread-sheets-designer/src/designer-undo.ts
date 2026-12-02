/* The Designer's undo plumbing: the workbook command-manager bridges the
 * designer registers ('__designerUndoable' and '__designerFormulaCommit'),
 * the per-sheet key registry they share, and the run/commit/restore helpers
 * the command routing uses. The class methods are thin wrappers around these
 * functions. */
import type { DesignerApi as Designer } from './designer-api.js';
import { messageText } from './resolve.js';
import { applyBuiltin, activeSheet, topCell } from './commands/actions.js';
import { extendView, type SheetInternals, type Worksheet } from './core-internals.js';

/** Payload of the '__designerUndoable' command the undo bridge registers on the workbook command manager. */
interface UndoBridgeCommand {
  cmd: string;
  actionName: string;
  args?: Record<string, unknown>;
  before?: string;
  after?: string;
  sheetKey: number;
}

/** Payload of the '__designerFormulaCommit' command registered by the formula-bar bridge. */
interface FormulaCommitCommand {
  cmd: string;
  row: number;
  col: number;
  value?: string;
  before?: string;
  /** TASK 91: array-formula range when the committed cell is an array-formula anchor (`{=...}` text). */
  array?: { rowCount: number; colCount: number };
  sheetKey: number;
}

/**
 * TASK 139 (battery `dsn.insertRows`/`dsn.insertColumns`/`dsn.deleteRows`/`dsn.deleteColumns`/
 * `dsn.hideRows`, official `getUndoStack` cmds): the trial names the stack entry of a Designer
 * action with the command the trial itself registers for it — the context-menu command for the
 * row/column structure actions, `Designer.hideRows` for hiding rows. The bridge records those
 * names via `_historyCmd` so `getUndoStack()` reads the same on both sides.
 */
const officialHistoryLabels: Record<string, string> = {
  insertSheetRows: 'gc.spread.contextMenu.insertRows',
  insertRows: 'gc.spread.contextMenu.insertRows',
  insertSheetColumns: 'gc.spread.contextMenu.insertColumns',
  insertColumns: 'gc.spread.contextMenu.insertColumns',
  deleteSheetRows: 'gc.spread.contextMenu.deleteRows',
  deleteRows: 'gc.spread.contextMenu.deleteRows',
  deleteSheetColumns: 'gc.spread.contextMenu.deleteColumns',
  deleteColumns: 'gc.spread.contextMenu.deleteColumns',
  hideRows: 'Designer.hideRows',
  /* TASK 157 item 8 (`.probe/t157/k34-undo-labels.mjs`, 19.2.5 trial): the trial records the Home
   * formatting commands in `undoManager().getUndoStack()` under these `Designer.*` names — our
   * bridge records `__designerUndoable` and labels the stack entry with the trial name. */
  fontWeight: 'Designer.setFontWeight',
  fontItalic: 'Designer.setFontStyle',
  fontUnderline: 'Designer.setUnderline',
  mergeCenter: 'Designer.mergeCenter',
  unmergeCells: 'Designer.unmergeCells',
  formatPercentage: 'Designer.setFormatter',
  formatComma: 'Designer.setFormatter',
  formatAccountingNumber: 'Designer.setFormatter',
  formatCurrency: 'Designer.setFormatter',
  formatNumber: 'Designer.setFormatter',
  wrapText: 'Designer.setWordWrap',
  leftAlign: 'Designer.setHAlign',
  centerAlign: 'Designer.setHAlign',
  rightAlign: 'Designer.setHAlign',
  generalAlign: 'Designer.setHAlign',
  justifyAlign: 'Designer.setHAlign',
  distributedAlign: 'Designer.setHAlign',
  fillAlign: 'Designer.setHAlign',
  centerContinuousAlign: 'Designer.setHAlign',
  increaseIndent: 'Designer.setIndent',
  decreaseIndent: 'Designer.setIndent',
  increaseDecimal: 'Designer.increaseDecimal',
  decreaseDecimal: 'Designer.decreaseDecimal',
  border: 'Designer.setBorder',
  /* The ribbon split MAIN half dispatches the LEAF command name with the parent as property
   * (TASK 156 split-button fix); the trial labels those entries with the PARENT command name. */
  bottomBorder: 'Designer.setBorder',
  mergeCenterButton: 'Designer.mergeCenter',
  // TASK 157 item 7 (`.probe/t157/dbg17.mjs`): Format as Table and Convert to Range are recorded
  // by the trial as `Designer.formatAsTable` / `tableToRange`.
  applyTable: 'Designer.formatAsTable',
  formatTableListContent: 'Designer.formatAsTable',
  /* TASK 157 item 7 (`.probe/t157/k82-styles-single.mjs`, 19.2.5 trial): applying a Cell Styles
   * gallery tile records `Designer.addAndSetStyleByName` in the workbook undo stack. */
  cellStylesListContent: 'Designer.addAndSetStyleByName',
  convertTableToRange: 'tableToRange',
  /* TASK 157 item 6 (`.probe/t157/k46-link-comment.mjs`, 19.2.5 trial): the Hyperlink dialog's OK
   * and the cell menu's "Remove Hyperlink" record `Designer.setHyperlink` /
   * `Designer.removeHyperlink`, and BOTH are undoable (Ctrl+Z brings the link and its themed
   * `#0563c1` foreColor back). */
  applyHyperlink: 'Designer.setHyperlink',
  removeHyperlinks: 'Designer.removeHyperlink',
  removeHyperlink: 'Designer.removeHyperlink',
  /* TASK 157 item 5 (`.probe/t157/k44/k49/k53` batteries, 19.2.5 trial): the cell menu's comment
   * entries are undoable and carry the trial's core command names; the trial labels the menu
   * insert `gc.spread.contextMenu.insertComment` (k53) and its delete `gc.spread.contextMenu.deleteComment`
   * (k44), while a "New Threaded Comment" menu row records `gc.spread.contextMenu.insertThreadedComment`
   * (k49 pre-B diag). Every comment-text commit (editor Escape/click-away) records `changeComment`. */
  contextMenuInsertComment: 'gc.spread.contextMenu.insertComment',
  contextMenuDeleteComment: 'gc.spread.contextMenu.deleteComment',
  contextMenuInsertThreadedComment: 'gc.spread.contextMenu.insertThreadedComment',
  removeThreadedComment: 'removeThreadedComment',
  changeComment: 'changeComment',
  /* TASK 157 item 2 (`.probe/t157/k65-tabcolor-single.mjs`): the trial records the tab-color pick
   * in the workbook undo stack as `Designer.setSheetTabColor`. */
  setSheetTabColor: 'Designer.setSheetTabColor',
};

export function runUndoable(d: Designer, commandName: string, args: Record<string, unknown>): void {
  const sheet = activeSheet(d);
  const before = JSON.stringify(sheet.toJSON());
  const options: Record<string, unknown> = { cmd: '__designerUndoable', actionName: commandName, args, before, sheetKey: undoSheetKey(d, sheet) };
  const label = officialHistoryLabels[commandName];
  if (label) options._historyCmd = label;
  d.getWorkbook().commandManager().execute(options);
  d.invalidate();
}
export function applyUndoableAction(d: Designer, name: string, args: Record<string, unknown>): boolean | void {
  return applyBuiltin(d, name, args);
}
export function restoreUndoable(d: Designer, sheetJSON: string): void {
  const sheet = activeSheet(d);
  if (sheetJSON) sheet.fromJSON(JSON.parse(sheetJSON));
  d.invalidate();
}
export function installUndoBridge(d: Designer): void {
  d._undoTarget = '__designerUndoable';
  d.getWorkbook().commandManager().register('__designerUndoable', {
    canUndo: true,
    execute: (_ctx: unknown, options: UndoBridgeCommand, isUndo: boolean) => {
      const sheet = d._undoSheets.get(options.sheetKey);
      if (!sheet) return false;
      // TASK 157 item 5: the bridge's own writes must not be re-recorded by the comment recorder.
      d._undoBridgeBusy = true;
      try {
        if (isUndo) {
          if (options.before) sheet.fromJSON(JSON.parse(options.before));
          d.invalidate();
          // TASK 139 (battery `dsn.*` official stepRets): the trial's Designer commands report
          // `undefined` from their undo replay — `Designer.hideRows` is the measured exception
          // (undo=true, redo=undefined).
          return options.actionName === 'hideRows' ? true : undefined;
        }
        if (options.after) {
          sheet.fromJSON(JSON.parse(options.after));
          d.invalidate();
          return undefined; // redo replay: the trial's Designer commands report nothing (dsn stepRets)
        }
        const result = applyBuiltin(d, options.actionName, options.args ?? {});
        options.after = JSON.stringify(sheet.toJSON());
        d.invalidate();
        return result === false ? false : undefined;
      } finally {
        d._undoBridgeBusy = false;
      }
    },
  });
  // TASK 139 (battery `ui.type_enter` official `after.um.cmds=['editCell']`, fresh-page probe
  // 2026-11-29 — round 1's 'Designer.deleteLeftCells' label came from a cross-case-contaminated
  // page where the official keyboard input no-oped): the trial hosts the cell-edit commit under
  // the CORE `editCell` command; the Designer installs no override.
}
export function undoSheetKey(d: Designer, sheet: Worksheet): number {
  let key = d._undoSheetIds.get(sheet);
  if (key === undefined) {
    key = d._undoSheets.size;
    d._undoSheets.set(key, sheet);
    d._undoSheetIds.set(sheet, key);
  }
  return key;
}
/**
 * TASK 109 (measured 2026-11-24 through the trial's own formula bar): committing a plain
 * number (`130`) stores it as a NUMBER (right-aligned, feeds aggregates like pivot
 * refreshes); only other literal text stays a string.
 */
function commitLiteral(text: string): unknown {
  const trimmed = text.trim();
  if (/^-?(?:\d+(?:\.\d+)?|\.\d+)(?:[eE][-+]?\d+)?$/.test(trimmed)) {
    const value = Number(trimmed);
    if (Number.isFinite(value)) return value;
  }
  return text;
}

export function installFormulaCommit(d: Designer): void {
  d.getWorkbook().commandManager().register('__designerFormulaCommit', {
    canUndo: true,
    execute: (_ctx: unknown, options: FormulaCommitCommand, isUndo: boolean) => {
      const sheet = d._undoSheets.get(options.sheetKey);
      if (!sheet) return false;
      if (isUndo) { sheet.fromJSON(JSON.parse(options.before as string)); }
      else {
        const text = String(options.value ?? '');
        if (text.startsWith('{=') && text.endsWith('}')) { // TASK 91: array formula committed from the bar
          const range = options.array ?? { rowCount: 1, colCount: 1 };
          sheet.setArrayFormula(options.row, options.col, range.rowCount, range.colCount, text.slice(2, -1));
        }
        else if (text.startsWith('=')) sheet.setFormula(options.row, options.col, text); else {
          sheet.setFormula(options.row, options.col, null);
          sheet.setValue(options.row, options.col, text === '' ? null : commitLiteral(text));
        }
      }
      d.invalidate();
      return true;
    },
  });
}
/** Commits formula-bar text through the undoable bridge (snapshots the sheet JSON first). */
export function commitFormula(d: Designer, text: string, move?: 'down' | 'right'): void {
  const sheet = activeSheet(d);
  const { row, col } = topCell(sheet);
  const before = JSON.stringify(sheet.toJSON());
  const array = extendView<SheetInternals, object>(sheet)._arrayFormula?.(row, col);
  try {
    d.getWorkbook().commandManager().execute({
      cmd: '__designerFormulaCommit', row, col, value: text, before, array, sheetKey: undoSheetKey(d, sheet),
    });
  } catch (error) { d.showMessageBox(String(error), messageText(d, 'error', 'Error'), 3); }
  // TASK 147 (official battery): Enter in the formula bar commits and moves the active cell
  // DOWN, Tab commits and moves it RIGHT (probe t147 fbTab: A22 "77" + Tab -> value committed,
  // active B22). The ✓ button passes no move. Multi-cell selections keep the block.
  if (move) {
    const sel = sheet.getSelections();
    const single = sel.length === 1 && sel[0].rowCount === 1 && sel[0].colCount === 1;
    if (single) {
      const targetRow = move === 'down' ? Math.min(row + 1, sheet.getRowCount() - 1) : row;
      const targetCol = move === 'right' ? Math.min(col + 1, sheet.getColumnCount() - 1) : col;
      const view = extendView<{ _userSetActiveCell?: (row: number, col: number) => void }, object>(sheet);
      if (view._userSetActiveCell) view._userSetActiveCell(targetRow, targetCol);
      else sheet.setActiveCell(targetRow, targetCol);
    }
  }
  d.invalidate();
}
