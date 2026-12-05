import type { Worksheet } from '../worksheet.ts';
import { coordinate } from '../sheet-common.ts';
import { Range } from '../primitives.ts';
import { _sameRanges } from './presence.ts';
import { _expandSelectionToSpans } from './merged-spans.ts';
import { updateSelections } from './update-selections.ts';
import { Events } from '../events.ts';
import { VIEW } from './enums.ts';

export function setActiveCell(
  sheet: Worksheet,
  row: number,
  col: number,
  byUser = false,
  via: 'key' | 'click' | 'page' = 'key',
): void {
  coordinate(row);
  coordinate(col);
  if (row === sheet.activeRow && col === sheet.activeCol) {
    // TASK 138 (battery `n-ctrl-end`, Windows): clicking the ALREADY-active cell fires nothing at
    // all on the trial — not even `SelectionChanging` — so the unchanged move must not announce
    // the public pair (the presence bookkeeping stays).
    const target = [new Range(row, col, 1, 1)];
    const unchanged =
      byUser !== true ||
      _sameRanges(
        sheet.getSelections(),
        _expandSelectionToSpans(sheet, target),
      );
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
      const page = {
        sheet: sheet,
        sheetName: sheet.sheetName,
        row,
        col,
        cancel: false,
      };
      sheet._emit(Events.LeaveCell, page);
      if (page.cancel) {
        sheet.activeRow = from.row;
        sheet.activeCol = from.col;
        return;
      }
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
        sheet._emit(Events.EnterCell, {
          sheet: sheet,
          sheetName: sheet.sheetName,
          row,
          col,
        });
        updateSelections(sheet, [new Range(row, col, 1, 1)], true);
        sheet._view()?.a11yAnnounce(sheet);
        return;
      }
      if (!updateSelections(sheet, [new Range(row, col, 1, 1)], true)) return;
    }
  } else if (!updateSelections(sheet, [new Range(row, col, 1, 1)], byUser))
    return;
  sheet.activeRow = row;
  sheet.activeCol = col;
  if (byUser) {
    sheet._emit(Events.EnterCell, {
      sheet: sheet,
      sheetName: sheet.sheetName,
      row,
      col,
    });
  } else {
    // TASK 137 (measured on the official trial, probe `t137internals.setActiveCell`): a
    // programmatic active-cell move announces itself ONLY through the runtime-internal
    // `EnterCellInternal` (next to the presence pair) — the formula bar follows that, while no
    // public LeaveCell/EnterCell/ActiveCellChanged fires.
    sheet._emit(Events.EnterCellInternal, {
      sheet: sheet,
      sheetArea: VIEW,
      sheetName: sheet.sheetName,
      row,
      col,
    });
  }
  sheet._view()?.a11yAnnounce(sheet); // TASK 130: screen-reader announcement of the new active cell
}
