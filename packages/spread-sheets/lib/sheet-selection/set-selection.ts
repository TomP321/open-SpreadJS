import type { Worksheet } from '../worksheet.ts';
import { updateSelections } from './update-selections.ts';
import { Range } from '../primitives.ts';
import { Events } from '../events.ts';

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
export function setSelection(
  sheet: Worksheet,
  row: number,
  col: number,
  rowCount: number,
  colCount: number,
  byUser = false,
): void {
  const previousActive = { row: sheet.activeRow, col: sheet.activeCol };
  if (
    !updateSelections(sheet, [new Range(row, col, rowCount, colCount)], byUser)
  )
    return;
  sheet.activeRow = Math.max(0, row);
  sheet.activeCol = Math.max(0, col);
  // TASK 134 battery 6 (`batt6b.setSelection`, probe `setselection600`): a programmatic
  // selection announces itself on the trial ONLY as `ActiveCellChanged` (hosted sheets, when
  // the active cell actually moves) — never as `SelectionChanging`/`SelectionChanged`.
  // TASK 138 (battery `e-undo`): an UNDO restoring the selection fires no `ActiveCellChanged`.
  if (
    !byUser &&
    sheet.parent?._renderer() &&
    !sheet.parent?._isUndoing?.() &&
    (previousActive.row !== sheet.activeRow ||
      previousActive.col !== sheet.activeCol)
  )
    sheet._emit(Events.ActiveCellChanged, {
      sheet: sheet,
      row: sheet.activeRow,
      col: sheet.activeCol,
    });
  sheet.parent?._renderer()?.requestFullPaint();
  sheet.parent?._renderer()?.schedule();
}
