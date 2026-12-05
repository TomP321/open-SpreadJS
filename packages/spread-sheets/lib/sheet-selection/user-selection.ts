import type { Worksheet } from '../worksheet.ts';
import { Range } from '../primitives.ts';
import { updateSelections } from './update-selections.ts';
import { Events } from '../events.ts';

export function _setUserSelections(
  sheet: Worksheet,
  ranges: Range[],
  row: number,
  col: number,
  opts: { silent?: boolean } = {},
): void {
  if (sheet.policy === 0)
    ranges = ranges.map(
      (range) =>
        new Range(Math.max(0, range.row), Math.max(0, range.col), 1, 1),
    );
  if (
    !updateSelections(
      sheet,
      sheet.policy === 2 ? ranges : ranges.slice(-1),
      opts.silent ? 'silent' : true,
    )
  )
    return;
  sheet.activeRow = row;
  sheet.activeCol = col;
  sheet._view()?.a11yAnnounce(sheet); // TASK 130: screen-reader announcement of the new active cell
}

/**
 * TASK 138 (battery `n-tab-cycle4`/`n-enter-cycle4`, Windows measurement): Tab/Enter cycling the
 * ACTIVE cell inside a multi-cell selection — the selection range stays the same, so the trial
 * fires neither `SelectionChanging`/`SelectionChanged`, but the active-cell trio runs exactly as
 * for a keyboard move: LeaveCell(old) → ActiveCellChanged(new) → EnterCell(new).
 */
export function moveUserActiveCell(
  sheet: Worksheet,
  row: number,
  col: number,
): void {
  if (row === sheet.activeRow && col === sheet.activeCol) return;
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
  sheet.activeRow = row;
  sheet.activeCol = col;
  sheet._emit(Events.EnterCell, {
    sheet: sheet,
    sheetName: sheet.sheetName,
    row,
    col,
  });
  sheet._view()?.a11yAnnounce(sheet);
  sheet.parent?._renderer()?.requestFullPaint();
  sheet.parent?._renderer()?.schedule();
}
