/**
 * Selection state of `Worksheet`: the selection ranges and active cell
 * (with SelectionChanging/Changed/Leave/Enter events) plus the pending
 * copy/cut clipboard state. Bodies moved out of `worksheet.ts` unchanged
 * (`this` renamed to the `sheet` parameter).
 */
import { Range } from './primitives.js';
import { coordinate } from './sheet-common.js';
import { Events } from './events.js';
import { GC } from './generated/enums.js';
import type { Worksheet } from './worksheet.js';

const VIEW = GC.Spread.Sheets.SheetArea.viewport;

/**
 * TASK 56 (probe `.probe/api-sweep-probe.mjs t56-sel`): the trial normalizes stored selections over
 * merged spans — a stored selection that intersects a span expands to cover it completely
 * (getSelections reports the expanded range). Whole-row/column selections (negative extent) and the
 * cleared selection are left untouched; import-restored selections bypass `updateSelections` and are
 * NOT expanded, exactly like the trial's imported state.
 */
export function _expandSelectionToSpans(sheet: Worksheet, selections: Range[]): Range[] {
  const spans = sheet.area().spans;
  if (!spans.length) return selections;
  return selections.map((sel) => {
    if (sel.row < 0 || sel.col < 0 || sel.rowCount < 0 || sel.colCount < 0) return sel;
    let { row, col, rowCount, colCount } = sel;
    for (let stable = false; !stable; ) {
      stable = true;
      for (const span of spans) {
        if (!span.intersect(row, col, rowCount, colCount)) continue;
        const top = Math.min(row, span.row), left = Math.min(col, span.col);
        const bottom = Math.max(row + rowCount, span.row + span.rowCount), right = Math.max(col + colCount, span.col + span.colCount);
        if (top !== row || left !== col || bottom !== row + rowCount || right !== col + colCount) {
          row = top; col = left; rowCount = bottom - top; colCount = right - left; stable = false;
        }
      }
    }
    return row === sel.row && col === sel.col && rowCount === sel.rowCount && colCount === sel.colCount ? sel : new Range(row, col, rowCount, colCount);
  });
}

/**
 * TASK 70 (measured on the trial in paired probes): only USER-driven selection changes
 * (grid click/drag, keyboard, header click, the Designer name box) count as interaction
 * selections. Programmatic `setSelection`/`setActiveCell`/`addSelection`/`clearSelection`
 * move the selection without the trial firing `SelectionChanged` (probed: an API selection
 * fired neither Changing nor Changed, while a mouse click fired LeaveCell, EnterCell,
 * SelectionChanging and SelectionChanged). The Designer uses the `byUser` marker on the
 * Changed args to cache ribbon command states exactly like the trial (see the paired
 * gate `apps/designer-compare/test/data-regressions.spec.ts`). TASK 134 (battery 6) closed
 * the last gap: programmatic paths now fire nothing public either.
 */
export function setSelection(sheet: Worksheet, row: number, col: number, rowCount: number, colCount: number, byUser = false): void {
    const previousActive = { row: sheet.activeRow, col: sheet.activeCol };
    if (!updateSelections(sheet, [new Range(row, col, rowCount, colCount)], byUser)) return;
    sheet.activeRow = Math.max(0, row);
    sheet.activeCol = Math.max(0, col);
    // TASK 134 battery 6 (`batt6b.setSelection`, probe `setselection600`): a programmatic
    // selection announces itself on the trial ONLY as `ActiveCellChanged` (hosted sheets, when
    // the active cell actually moves) — never as `SelectionChanging`/`SelectionChanged`.
    // TASK 138 (battery `e-undo`): an UNDO restoring the selection fires no `ActiveCellChanged`.
    if (!byUser && sheet.parent?._renderer() && !sheet.parent?._isUndoing?.() && (previousActive.row !== sheet.activeRow || previousActive.col !== sheet.activeCol))
      sheet._emit(Events.ActiveCellChanged, { sheet: sheet, row: sheet.activeRow, col: sheet.activeCol });
    sheet.parent?._renderer()?.requestFullPaint();
    sheet.parent?._renderer()?.schedule();
}

export function updateSelections(sheet: Worksheet, selections: Range[], byUser: boolean | 'silent' = false): boolean {
    // TASK 161 (`.probe/t161/hdr5.mjs`): a selection move repaints the row/column HEADERS (their highlight), which the
    // incremental dirty-row paint skips — `setValue(...)` followed by `setSelection(...)` in the same frame left the old
    // header highlight on screen. Selection changes always repaint the whole viewport.
    sheet.parent?._renderer()?.requestFullPaint();
    const expanded = _expandSelectionToSpans(sheet, selections);
    const oldSelections = sheet.getSelections();
    // TASK 134 battery 6 (`batt6.setSelection`, `batt6b.setSelection`, probes `setselection600`/
    // `hosted.setSelection600`): the trial fires the cancellable public selection pair ONLY for
    // user-driven selections; a programmatic `setSelection`/`updateSelections`/`setActiveCell`
    // moves the selection without `SelectionChanging`/`SelectionChanged` (only its internal
    // presence bookkeeping and — hosted sheets only — `ActiveCellChanged`, see `setSelection`).
    // TASK 138 (battery `s-shift-space`/`s-ctrl-a-*`/`s-ctrl-shift-end`/`s-ctrl-shift-right`):
    // keyboard COMMAND selections (Shift/Ctrl+Space, Ctrl+A, Ctrl+Shift+End/Home, Ctrl+Shift+
    // arrows) are user input but the trial fires NO public selection pair for them either — the
    // `silent` mode gives exactly that bookkeeping-only update.
    if (byUser !== true) {
      const changedSelections = !_sameRanges(oldSelections, expanded);
      sheet.selections = expanded;
      // TASK 134 battery 6 (`batt6.setSelection`): the trial's programmatic selection change
      // announces itself only through the runtime-internal presence pair.
      if (changedSelections) announceSelectionPresence(sheet, oldSelections, sheet.getSelections());
      sheet.batch.invalidate();
      return true;
    }
    // TASK 138 (battery `s-shift-page-down`/`n-arrow-right-merged`, Windows): the trial reports the
    // span-EXPANDED range in `SelectionChanging` (a page extension over the merged C10:D11 announces
    // newSelections 2,2,29,2 — the merged column included), not the raw requested range.
    const info = {
      sheet: sheet,
      sheetName: sheet.sheetName,
      oldSelections: oldSelections,
      newSelections: expanded,
      cancel: false,
    };
    sheet._emit(Events.SelectionChanging, info);
    if (info.cancel) return false;
    // TASK 127 (`.probe/t127` paired click probe): clicking the already-selected cell fires
    // CellClick but NOT SelectionChanged on the trial — an unchanged range is deduplicated.
    const same = _sameRanges(sheet.selections, expanded);
    sheet.selections = expanded;
    if (!same) {
      sheet._emit(Events.SelectionChanged, {
        sheet: sheet,
        sheetName: sheet.sheetName,
        oldSelections: info.oldSelections,
        newSelections: sheet.getSelections(),
        byUser,
      });
    }
    sheet.batch.invalidate();
    return true;
}

function _sameRanges(a: { row: number; col: number; rowCount: number; colCount: number }[], b: { row: number; col: number; rowCount: number; colCount: number }[]): boolean {
    if (a.length !== b.length) return false;
    return a.every((r, i) => { const o = b[i]; return r.row === o.row && r.col === o.col && r.rowCount === o.rowCount && r.colCount === o.colCount; });
}

/**
 * TASK 134 battery 6 (probe `SelectionChangedForPresenceInternal` group): the trial's selection
 * bookkeeping announces every programmatic selection recomputation through the runtime-internal
 * `SelectionChangedForPresenceInternal`: one event when the selection stays identical (span
 * renormalization, `batt6.addSpan`), a clear-then-set pair when it changes (`batt6.setSelection`,
 * `batt6.setDataSource`).
 */
export function announceSelectionPresence(sheet: Worksheet, oldSelections: Range[], newSelections: Range[]): void {
    const fire = (oldRange: Range[], newRange: Range[]): void =>
      sheet._emit('SelectionChangedForPresenceInternal', {
        sheet: sheet,
        sheetName: sheet.sheetName,
        oldSelections: oldRange,
        newSelections: newRange,
      });
    if (_sameRanges(oldSelections, newSelections)) {
      fire(oldSelections, newSelections);
      return;
    }
    fire(oldSelections, []);
    fire([], newSelections);
}

export function setActiveCell(sheet: Worksheet, row: number, col: number, byUser = false, via: 'key' | 'click' | 'page' = 'key'): void {
    coordinate(row);
    coordinate(col);
    if (row === sheet.activeRow && col === sheet.activeCol) {
      // TASK 138 (battery `n-ctrl-end`, Windows): clicking the ALREADY-active cell fires nothing at
      // all on the trial — not even `SelectionChanging` — so the unchanged move must not announce
      // the public pair (the presence bookkeeping stays).
      const target = [new Range(row, col, 1, 1)];
      const unchanged = byUser !== true || _sameRanges(sheet.getSelections(), _expandSelectionToSpans(sheet, target));
      updateSelections(sheet, target, unchanged ? 'silent' : true);
      return;
    }
    // TASK 137 (supervisor measurement on the official trial): a programmatic `setActiveCell` fires
    // NO public selection event at all — not even LeaveCell/EnterCell. Only user-driven movement
    // (byUser) goes through the cancellable LeaveCell → EnterCell pair.
    if (byUser) {
      // TASK 138 (battery `n-arrow-*`/`e-*` groups, `?platform=win`): every user-driven active-cell
      // move fires `ActiveCellChanged` with the NEW row/col. The trial orders it right after
      // LeaveCell for arrows, BEFORE LeaveCell for PageUp/PageDown, and the CLICK path runs
      // EnterCell before the selection pair (the keyboard pair sits in between, before EnterCell).
      if (via === 'page') {
        // TASK 138 (`n-page-down`/`n-frz-page-down`, Windows): the trial runs PageUp/PageDown as
        // `ActiveCellChanged(new)` FIRST and its `LeaveCell` then reports the NEW row/col (the
        // active cell is already moved when the event runs); a cancelled LeaveCell puts it back.
        sheet._emit(Events.ActiveCellChanged, { sheet: sheet, row, col });
        const from = { row: sheet.activeRow, col: sheet.activeCol };
        sheet.activeRow = row;
        sheet.activeCol = col;
        const page = { sheet: sheet, sheetName: sheet.sheetName, row, col, cancel: false };
        sheet._emit(Events.LeaveCell, page);
        if (page.cancel) { sheet.activeRow = from.row; sheet.activeCol = from.col; return; }
        if (!updateSelections(sheet, [new Range(row, col, 1, 1)], true)) return;
      } else {
        const info = {
          sheet: sheet,
          sheetName: sheet.sheetName,
          row: sheet.activeRow,
          col: sheet.activeCol,
          cancel: false,
        };
        sheet._emit(Events.LeaveCell, info);
        if (info.cancel) return;
        sheet._emit(Events.ActiveCellChanged, { sheet: sheet, row, col });
        if (via === 'click') {
          sheet.activeRow = row;
          sheet.activeCol = col;
          sheet._emit(Events.EnterCell, { sheet: sheet, sheetName: sheet.sheetName, row, col });
          updateSelections(sheet, [new Range(row, col, 1, 1)], true);
          sheet._view()?.a11yAnnounce(sheet);
          return;
        }
        if (!updateSelections(sheet, [new Range(row, col, 1, 1)], true)) return;
      }
    } else if (!updateSelections(sheet, [new Range(row, col, 1, 1)], byUser)) return;
    sheet.activeRow = row;
    sheet.activeCol = col;
    if (byUser) {
      sheet._emit(Events.EnterCell, { sheet: sheet, sheetName: sheet.sheetName, row, col });
    } else {
      // TASK 137 (measured on the official trial, probe `t137internals.setActiveCell`): a
      // programmatic active-cell move announces itself ONLY through the runtime-internal
      // `EnterCellInternal` (next to the presence pair) — the formula bar follows that, while no
      // public LeaveCell/EnterCell/ActiveCellChanged fires.
      sheet._emit(Events.EnterCellInternal, { sheet: sheet, sheetArea: VIEW, sheetName: sheet.sheetName, row, col });
    }
    sheet._view()?.a11yAnnounce(sheet); // TASK 130: screen-reader announcement of the new active cell
}

export function _setUserSelections(sheet: Worksheet, ranges: Range[], row: number, col: number, opts: { silent?: boolean } = {}): void {
    if (sheet.policy === 0) ranges = ranges.map(range => new Range(Math.max(0, range.row), Math.max(0, range.col), 1, 1));
    if (!updateSelections(sheet, sheet.policy === 2 ? ranges : ranges.slice(-1), opts.silent ? 'silent' : true)) return;
    sheet.activeRow = row; sheet.activeCol = col;
    sheet._view()?.a11yAnnounce(sheet); // TASK 130: screen-reader announcement of the new active cell
}

/**
 * TASK 138 (battery `n-tab-cycle4`/`n-enter-cycle4`, Windows measurement): Tab/Enter cycling the
 * ACTIVE cell inside a multi-cell selection — the selection range stays the same, so the trial
 * fires neither `SelectionChanging`/`SelectionChanged`, but the active-cell trio runs exactly as
 * for a keyboard move: LeaveCell(old) → ActiveCellChanged(new) → EnterCell(new).
 */
export function moveUserActiveCell(sheet: Worksheet, row: number, col: number): void {
    if (row === sheet.activeRow && col === sheet.activeCol) return;
    const info = { sheet: sheet, sheetName: sheet.sheetName, row: sheet.activeRow, col: sheet.activeCol, cancel: false };
    sheet._emit(Events.LeaveCell, info);
    if (info.cancel) return;
    sheet._emit(Events.ActiveCellChanged, { sheet: sheet, row, col });
    sheet.activeRow = row;
    sheet.activeCol = col;
    sheet._emit(Events.EnterCell, { sheet: sheet, sheetName: sheet.sheetName, row, col });
    sheet._view()?.a11yAnnounce(sheet);
    sheet.parent?._renderer()?.requestFullPaint();
    sheet.parent?._renderer()?.schedule();
}

export function _clipboardMode(sheet: Worksheet, ): 'none' | 'copy' | 'cut' {
    const interaction = sheet._view()?.interaction as { clipboard?: unknown; cut?: boolean } | undefined;
    if (!interaction?.clipboard) return 'none';
    return interaction.cut ? 'cut' : 'copy';
}

export function _clipboardSource(sheet: Worksheet, ): { sheetName: string; row: number; col: number; rowCount: number; colCount: number } | null {
    const interaction = sheet._view()?.interaction as { clipboard?: { sheet?: { name(): string }; range: { row: number; col: number; rowCount: number; colCount: number } } } | undefined;
    const clip = interaction?.clipboard;
    if (!clip) return null;
    const r = clip.range;
    return { sheetName: clip.sheet?.name() ?? '', row: r.row, col: r.col, rowCount: r.rowCount, colCount: r.colCount };
}

export function getSelections(sheet: Worksheet, ): Range[] {
    return sheet.selections.map((s) => new Range(s.row, s.col, s.rowCount, s.colCount));
}

export function addSelection(sheet: Worksheet, row: number, col: number, rowCount: number, colCount: number): void {
    sheet.updateSelections([...sheet.selections, new Range(row, col, rowCount, colCount)]);
}

export function clearSelection(sheet: Worksheet, ): void {
    const previousActive = { row: sheet.activeRow, col: sheet.activeCol };
    sheet.updateSelections([]);
    // TASK 137 (measured on the official trial, probe `t137.D_clearSelection`): after
    // `clearSelection` the active cell reads (0,0) — it does NOT keep the previously active
    // position — and on a hosted sheet the reset announces itself exactly once as
    // `ActiveCellChanged` (no LeaveCell/EnterCell, no SelectionChanging/Changed).
    sheet.activeRow = 0;
    sheet.activeCol = 0;
    if (sheet.parent?._renderer() && (previousActive.row !== 0 || previousActive.col !== 0))
      sheet._emit(Events.ActiveCellChanged, { sheet: sheet, row: 0, col: 0 });
}

export function getActiveRowIndex(sheet: Worksheet, ): number {
    return sheet.activeRow;
}

export function getActiveColumnIndex(sheet: Worksheet, ): number {
    return sheet.activeCol;
}
