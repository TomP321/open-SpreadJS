/* Workbook event binding of the Designer: (re)binds the event types that make
 * the ribbon, formula bar and panels refresh, the cell-button command bridge
 * and the format-painter / range-pick SelectionChanged handler. The class
 * method is a thin wrapper around `bindDesignerWorkbookEvents`. */
import type { DesignerApi as Designer } from './designer-api.ts';
import { setDockPane } from './dock-panes.ts';
import { invalidateChartLauncherState, toA1 } from './commands/insert.ts';
import { activeSheet } from './commands/base.ts';
import { installProtectedCellAlert, installTabRenameAlert } from './designer-sheet-dialogs.ts';
import { consumeFormatPainter } from './commands/format-painter.ts';
import { activePivot } from './pivot-designer.ts';
import { chartsOf, internals } from './core-internals.ts';
import { beginShapeTextEdit } from './designer-shapes.ts';
import { messageText } from './resolve.ts';
import { MessageBoxIcon, MessageBoxButtons } from './types.ts';
import type { GC } from '@mescius/spread-sheets';

/** Core `EditValidationFailed` / contract `ValidationError` args as the alert handlers read them. */
type ValidationEditArgs = {
  sheet?: GC.Spread.Sheets.Worksheet;
  row: number;
  col: number;
  validator?: GC.Spread.Sheets.DataValidation.DefaultDataValidator & { showErrorMessage?(): boolean };
};

const insertColumnName = (index: number): string => toA1({ row: 0, col: index, rowCount: 1, colCount: 1 }).replace(/\d+$/, '');

/**
 * TASK 77: the docked PivotTable Field List follows the selection. Measured on the running trial
 * (apps/designer-compare server 5188, probes `.probe/t77/pw-follow.mjs` → t77-follow.json,
 * `pw-reopen.mjs` → t77-reopen.json, `pw-manualclose.mjs` → t77-manualclose.json):
 *  * selection into a pivot: the panel auto-opens (grid 1218 → 903 at 1280px); selection out:
 *    it auto-closes; re-entering re-opens — AS LONG AS the panel has not been closed manually;
 *  * a manual close (Field List command, the panel's X button, or a Field List execution while
 *    no pivot is active) switches the following OFF: later selection changes into the pivot no
 *    longer open the panel;
 *  * a Field List execution with no active pivot does not open the panel at all (no-op).
 * Creating a pivot arms the following again (createPivot), as does opening it on an active pivot.
 * Exported so the rule has a unit test of its own.
 */
export function pivotFieldListFollowSelection(d: Designer): void {
  const pivot = activePivot(d);
  if (pivot && !d._pivotFieldListOpen) {
    if (!d._pivotFieldListFollow) return;
    d._pivotFieldListMounted = true;
    setDockPane(d, 'pivot', true);
    d._pivotFieldListName = String(pivot.name() ?? '');
    d.invalidate();
  } else if (!pivot && d._pivotFieldListOpen) {
    setDockPane(d, 'pivot', false);
    d._pivotFieldListName = null;
    d.invalidate();
  }
}

/** `ButtonClicked` event args plus the cell-button `command` our core fills in. */
type ButtonClickedArgs = GC.Spread.Sheets.IButtonClickedEventArgs & { command?: unknown };

/** `SelectionChanged` event args (the designer binds a second, args-only handler). */
type SelectionChangedArgs = GC.Spread.Sheets.ISelectionChangedEventArgs & {
  /** TASK 70: our core marks interaction-driven selections (grid/keyboard/name box) `true`;
   * programmatic `setSelection`/`setActiveCell` calls come through `false`. */
  byUser?: boolean;
};

export function bindDesignerWorkbookEvents(d: Designer): void {
  const schedule = (): void => { d.invalidate(); };
  // TASK 158 (battery `protect_locked`): the core asks the Designer to show the trial's
  // protected-sheet alert when an edit lands on a locked cell.
  installProtectedCellAlert(d);
  for (const [type, handler] of d._workbookHandlers) {
    try { d.getWorkbook().unbind(type, handler); } catch { /* ignore */ }
  }
  d._workbookHandlers = [];
  const events = d.gc.Spread.Sheets.Events;
  const types = [
    events.SelectionChanged, events.ActiveSheetChanged, events.ValueChanged, events.CellChanged,
    events.RangeChanged, events.SheetChanged, events.RowChanged, events.ColumnChanged,
    events.EditEnded, events.EditStarting, events.ClipboardChanged,
    events.FloatingObjectSelectionChanged, events.FloatingObjectChanged, events.FloatingObjectRemoved, events.FloatingObjectLoaded,
    // TASK 147 (battery panels.comments): a raw-API threaded-comment change updates the docked
    // comment panel live on the trial; ours stayed on "No comments" because the panel only
    // re-reads on invalidate, so the change event must drive it.
    events.ThreadedCommentChanged,
    // Pivot changes repaint the contextual ribbon, the docked panel and the Active Field box (TASK 47).
    events.PivotTableChanged, events.PivotTableChanging,
    // TASK 147 (battery nameBox.base): a PROGRAMMATIC setActiveCell moves the active cell with no
    // public selection event — the core announces it only through `EnterCellInternal`, and the trial
    // re-reads the name box + formula bar from it. Without this listener ours kept showing a stale
    // "B2" after the sheet moved the active cell programmatically (the trial showed the new "E4").
    (events as unknown as { EnterCellInternal?: string }).EnterCellInternal,
    // TASK 159 (name box probe `.probe/f159/nb9o.mjs` vs `nb9.mjs`): a programmatic `setSelection` that moves the
    // active cell announces only `ActiveCellChanged` — the trial's name box follows it at once, ours kept the old text.
    (events as unknown as { ActiveCellChanged?: string }).ActiveCellChanged,
    // TASK 158 (battery `zoom_label`/`zoom_wheel`): the trial's status bar (value + slider knob)
    // follows EVERY zoom change — the grid's Ctrl+wheel gesture and the public `sheet.zoom()`
    // included — so the internal zoom announcement has to invalidate the Designer too.
    (events as unknown as { ZoomChangedInternal?: string }).ZoomChangedInternal,
  ].filter((name): name is string => Boolean(name));
  for (const type of types) {
    const handler = (): void => schedule();
    try { d.getWorkbook().bind(type, handler); d._workbookHandlers.push([type, handler]); } catch { /* ignore */ }
  }
  // TASK 128: backstage New/Open/Import confirm when "current file has been modified" — any
  // content/style change after the last file operation marks it (the trial marks it too when
  // the app edited the workbook through the public API, probe `.probe/t128-probe21.json`).
  // Changes while the designer itself runs a file operation are ignored (load events).
  const markFileModified = (): void => { if (!d._fileOperation) d._fileModified = true; };
  for (const type of [
    events.CellChanged, events.RowChanged, events.ColumnChanged, events.RangeChanged,
    events.RowHeightChanged, events.ColumnWidthChanged, events.ClipboardPasted,
    events.DragFillBlockCompleted, events.FloatingObjectChanged, events.FloatingObjectRemoved,
  ]) {
    try { d.getWorkbook().bind(type as string, markFileModified); d._workbookHandlers.push([type as string, markFileModified]); } catch { /* ignore */ }
  }
  // TASK 70: an active-sheet switch always takes the new sheet's selection into the chart rule.
  try { d.getWorkbook().bind(events.ActiveSheetChanged, () => { invalidateChartLauncherState(d); installProtectedCellAlert(d); }); } catch { /* ignore */ }
  /* TASK 157 item 5 (`.probe/t157/k44-comment-link.mjs`, `k49-undo-semantics.mjs`, `k53-ribbon-comments.mjs`
   * on the 19.2.5 trial): every comment-text commit — the classic comment editor closing on Escape
   * or on a click elsewhere — records `changeComment` in the workbook's undo stack
   * (`[…, "changeComment"]` after Insert Comment + typing + Escape). A bridge replay
   * (`d._undoBridgeBusy`) must not re-record itself, and only TEXT changes are recorded: the trial's
   * state/display-mode announcements carry no undo entry. */
  const recordCommentChange = (_event: unknown, args?: { propertyName?: string; sheetName?: string; row?: number; col?: number; newValue?: unknown; oldValue?: unknown; viaCommand?: boolean }): void => {
    if (d._undoBridgeBusy || args?.propertyName !== 'text' || args.viaCommand === true) return;
    /* TASK 157 (k44/k53): the trial records the commit as the CORE `changeComment` command, whose
     * replay restores the previous text; recording it through the command manager (not the
     * Designer's JSON bridge) keeps the trial's stack entry and its `undo()` answer identical. */
    try {
      d._undoBridgeBusy = true;
      d.getWorkbook().commandManager().execute({
        cmd: 'changeComment', sheetName: args.sheetName ?? d.getWorkbook().getActiveSheet().name(),
        row: args.row, col: args.col, text: String(args.newValue ?? ''), previous: String(args.oldValue ?? ''),
        viaDesigner: true, _historyCmd: 'changeComment',
      });
    } catch { /* ignore */ } finally { d._undoBridgeBusy = false; }
  };
  try { d.getWorkbook().bind(events.CommentChanged, recordCommentChange); d._workbookHandlers.push([events.CommentChanged, recordCommentChange]); } catch { /* ignore */ }
  // TASK 110: when the core's inline sheet-tab rename editor opens (double-click or the
  // context-menu Rename), make sure the renderer carries the alert hook — an invalid commit must
  // show the "SpreadJS Designer" message. The view may not exist yet at Designer construction,
  // so the hook is (re)installed here as well.
  try { d.getWorkbook().bind(events.SheetTabDoubleClick, () => { installTabRenameAlert(d); }); } catch { /* ignore */ }
  /* TASK 77 (trial measurements on apps/designer-compare, see `pivotFieldListFollowSelection`
   * above for the full rule): the docked pivot Field List panel follows the selection while its
   * follow mode is armed; a sheet switch re-reads the new sheet's selection the same way. */
  const pivotFieldListAutoShow = (): void => pivotFieldListFollowSelection(d);
  // TASK 147 (battery panels.pivot): a PROGRAMMATIC active-cell move onto a pivot opens the Field
  // List on the trial, and that path announces itself only via EnterCellInternal (no public
  // SelectionChanged), so the auto-show must listen to it too.
  for (const type of [events.SelectionChanged, events.ActiveSheetChanged, (events as unknown as { EnterCellInternal?: string }).EnterCellInternal].filter((name): name is string => Boolean(name))) {
    try { d.getWorkbook().bind(type, pivotFieldListAutoShow); d._workbookHandlers.push([type, pivotFieldListAutoShow]); } catch { /* ignore */ }
  }
  // TASK 158 (battery `shape_text`): double-clicking a shape enters its inline text editor,
  // like the trial's; the core owns the hit test and announces the gesture here.
  const shapeDoubleClick = (): void => { beginShapeTextEdit(d); };
  const shapeDoubleClickType = (events as unknown as { ShapeDoubleClickInternal?: string }).ShapeDoubleClickInternal;
  if (shapeDoubleClickType) {
    try { d.getWorkbook().bind(shapeDoubleClickType, shapeDoubleClick); d._workbookHandlers.push([shapeDoubleClickType, shapeDoubleClick]); } catch { /* ignore */ }
  }
  // A cell button (style.cellButtons) command that names a designer command runs through the designer.
  const buttonClicked = (_event: unknown, args: ButtonClickedArgs): void => {
    const name = args?.command;
    if (typeof name !== 'string' || !name || name === 'none') return;
    if (d.getCommand(name)) d.executeCommand(name);
  };
  try { d.getWorkbook().bind(events.ButtonClicked, buttonClicked); d._workbookHandlers.push([events.ButtonClicked, buttonClicked]); } catch { /* ignore */ }
  // TASK 70: dedicated cache listener (the painter/pick handler below keeps its historical
  // single-parameter signature untouched). `info` is the SECOND handler parameter (core
  // `events.ts` emits `(eventObject, info)`).
  const chartLauncherEvents = (event: unknown, args?: SelectionChangedArgs): void => {
    // Trial parity: the eight chart launchers keep their creation-time state until a USER
    // selection change arrives (the trial ignores API selections and data writes here).
    if (args?.byUser === true) invalidateChartLauncherState(d);
    void event;
  };
  try { d.getWorkbook().bind(events.SelectionChanged, chartLauncherEvents); } catch { /* ignore */ }
  // TASK 74 (measured on the trial, `.probe/t74/measure9-official.json`): making a cell
  // selection drops the selected floating objects — after a cell click the chart is no
  // longer selected and its Chart Design tab closes. Our core already clears the
  // shape/picture selection on a grid click (`interaction.ts`), but a chart keeps its
  // selection flag because its hit-testing lives on the chart's own host element, so the
  // designer closes it here.
  const closeObjectSelection = (event: unknown, args?: SelectionChangedArgs): void => {
    const info = args?.byUser !== undefined ? args : (event as SelectionChangedArgs);
    if (info?.byUser !== true) return;
    for (const chart of chartsOf(info.sheet ?? activeSheet(d)).all()) if (chart.isSelected?.()) chart.isSelected(false);
  };
  try { d.getWorkbook().bind(events.SelectionChanged, closeObjectSelection); d._workbookHandlers.push([events.SelectionChanged, closeObjectSelection]); } catch { /* ignore */ }
  /* TASK 107: the core emits workbook events as `(eventObject, info)`, so this handler must read
   * the args from the SECOND parameter (the neighbouring handlers do; this one kept the historical
   * single-parameter signature). With `args` holding the event object, `args.byUser`/`args.sheet`
   * were always undefined: the format painter never painted on a user click, and the "select a
   * range on the sheet" flow (chart/conditional-formatting picking) never completed. */
  d.getWorkbook().bind(events.SelectionChanged, (event: unknown, args?: SelectionChangedArgs) => {
    const info = args?.byUser !== undefined || args?.sheet !== undefined ? args : (event as SelectionChangedArgs);
    const painter = d._formatPainterStyle;
    // Trial (TASK 75 r3 probe): an API-driven selection change does NOT consume the
    // armed format painter — only a user interaction paints.
    if (painter && info?.byUser === true && !d._applyingPainter) {
      d._applyingPainter = true;
      try { d.runUndoable('applyFormatPainter', {}); } finally {
        // TASK 107: only the unlocked (single-click) painter consumes itself; the trial's
        // double-click lock keeps painting the following targets.
        consumeFormatPainter(d);
        d._applyingPainter = false;
      }
    }
    const pick = d._rangePick;
    if (pick && info?.sheet) {
      const ranges = info.sheet.getSelections?.() ?? [];
      const range = ranges[0];
      if (range && range.rowCount > 0 && range.colCount > 0) {
        const endRow = range.row + range.rowCount - 1, endCol = range.col + range.colCount - 1;
        const same = range.row === endRow && range.col === endCol;
        const address = `${insertColumnName(range.col)}${range.row + 1}${same ? '' : `:${insertColumnName(endCol)}${endRow + 1}`}`;
        d._rangePick = null;
        pick.done(address);
        d.invalidate();
      }
    }
    void args;
  });
  // TASK 108 (official probe): data-validation alert for a blocked UI edit. The core keeps the
  // cell editor open and emits `EditValidationFailed`; the trial shows the validator's custom
  // title/message (fallbacks: 'SpreadJS Designer' + the two default lines), Stop = red icon,
  // Warning = yellow triangle, OK/Cancel buttons — OK re-focuses the edit (text selected),
  // Cancel discards it (old value restored). Information alerts commit first and acknowledge
  // with a single OK (the core fires the contract `ValidationError` after such a commit).
  const validationFail = (_event: unknown, args?: ValidationEditArgs): void => {
    const validator = args?.validator;
    if (!validator) return;
    const style = Number(validator.errorStyle?.() ?? 0);
    const title = String(validator.errorTitle?.() ?? '') || messageText(d, 'designerDialogTitle', 'SpreadJS Designer');
    const custom = String(validator.errorMessage?.() ?? '');
    const text = custom || `${messageText(d, 'invalidValueEntered', 'The Value you entered is not valid.')}\n\n${messageText(d, 'restrictedValues', 'A user has restricted values that can be entered into this cell.')}`;
    const interaction = internals(args?.sheet ?? activeSheet(d))._view()?.interaction;
    d.showMessageBox(text, title, style === 1 ? MessageBoxIcon.warning : MessageBoxIcon.error,
      () => interaction?.validationRetry?.(),
      () => interaction?.validationCancel?.(),
      MessageBoxButtons.okCancel);
  };
  try { d.getWorkbook().bind('EditValidationFailed', validationFail); d._workbookHandlers.push(['EditValidationFailed', validationFail]); } catch { /* ignore */ }
  const validationInfo = (_event: unknown, args?: ValidationEditArgs): void => {
    const validator = args?.validator;
    if (!validator || Number(validator.errorStyle?.() ?? 0) !== 2) return;
    if (typeof validator.showErrorMessage !== 'function' || !validator.showErrorMessage()) return;
    const value = (args as { value?: unknown })?.value;
    if (typeof value === 'string' && value.startsWith('=')) return;
    const title = String(validator.errorTitle?.() ?? '') || messageText(d, 'designerDialogTitle', 'SpreadJS Designer');
    const custom = String(validator.errorMessage?.() ?? '');
    const text = custom || `${messageText(d, 'invalidValueEntered', 'The Value you entered is not valid.')}\n\n${messageText(d, 'restrictedValues', 'A user has restricted values that can be entered into this cell.')}`;
    d.showMessageBox(text, title, MessageBoxIcon.info, undefined, undefined, MessageBoxButtons.ok);
  };
  try { d.getWorkbook().bind(events.ValidationError, validationInfo); d._workbookHandlers.push([events.ValidationError, validationInfo]); } catch { /* ignore */ }
}
