import type { Worksheet } from '../worksheet.ts';
import { Range } from '../primitives.ts';
import { Events } from '../events.ts';

export function getSelections(sheet: Worksheet): Range[] {
  return sheet.selections.map(
    (s) => new Range(s.row, s.col, s.rowCount, s.colCount),
  );
}

export function addSelection(
  sheet: Worksheet,
  row: number,
  col: number,
  rowCount: number,
  colCount: number,
): void {
  sheet.updateSelections([
    ...sheet.selections,
    new Range(row, col, rowCount, colCount),
  ]);
}

export function clearSelection(sheet: Worksheet): void {
  const previousActive = { row: sheet.activeRow, col: sheet.activeCol };
  sheet.updateSelections([]);
  // TASK 137 (measured on the official trial, probe `t137.D_clearSelection`): after
  // `clearSelection` the active cell reads (0,0) — it does NOT keep the previously active
  // position — and on a hosted sheet the reset announces itself exactly once as
  // `ActiveCellChanged` (no LeaveCell/EnterCell, no SelectionChanging/Changed).
  sheet.activeRow = 0;
  sheet.activeCol = 0;
  if (
    sheet.parent?._renderer() &&
    (previousActive.row !== 0 || previousActive.col !== 0)
  )
    sheet._emit(Events.ActiveCellChanged, { sheet: sheet, row: 0, col: 0 });
}

export function getActiveRowIndex(sheet: Worksheet): number {
  return sheet.activeRow;
}

export function getActiveColumnIndex(sheet: Worksheet): number {
  return sheet.activeCol;
}
