import { Events } from './events.ts';
import { Range } from './primitives.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionTouchSelectionMethods = {
  /**
   * Selection change of a touch tap, fired on pointer-UP (the trial changes nothing on DOWN).
   * Event order as measured on the trial: CellClick, then SelectionChanged.
   */
  performTouchSelection(
    hit: { row: number; col: number; sheetArea: number },
    x: number,
    y: number,
  ): void {
    const s = this.view.sheet!;
    s._emit(Events.CellClick, { ...this.info(hit, hit.sheetArea), x, y });
    if (hit.row < 0 || hit.col < 0) {
      const R = s.getRowCount(),
        C = s.getColumnCount();
      s._setUserSelections(
        [new Range(hit.row, hit.col, hit.row < 0 ? R : 1, hit.col < 0 ? C : 1)],
        Math.max(0, hit.row),
        Math.max(0, hit.col),
      );
      this.anchor = { row: Math.max(0, hit.row), col: Math.max(0, hit.col) };
    } else {
      const span = s.getSpan(hit.row, hit.col);
      if (span) this.clickSpanSelection(span);
      else this.selectTo(hit.row, hit.col, false, false, 'click');
    }
  },
  /**
   * TASK 138 (`n-arrow-right-merged`/`n-click-merge-interior`, Windows): clicking inside a merged
   * cell selects the WHOLE span in ONE user selection — the trial's Selection pair already carries
   * the span (`newSelections=9,2,2,2`) with the active cell on the span origin, after
   * LeaveCell → ActiveCellChanged → EnterCell (the click order).
   */
  clickSpanSelection(span: Range): void {
    const s = this.view.sheet!;
    const row = span.row,
      col = span.col;
    const already =
      s.getActiveRowIndex() === row &&
      s.getActiveColumnIndex() === col &&
      s
        .getSelections()
        .some(
          (r) =>
            r.row === row &&
            r.col === col &&
            r.rowCount === span.rowCount &&
            r.colCount === span.colCount,
        );
    this.anchor = { row, col };
    if (already) return;
    const info = {
      sheet: s,
      sheetName: s.sheetName,
      row: s.getActiveRowIndex(),
      col: s.getActiveColumnIndex(),
      cancel: false,
    };
    s._emit(Events.LeaveCell, info);
    if (info.cancel) return;
    s._emit(Events.ActiveCellChanged, { sheet: s, row, col });
    s.activeRow = row;
    s.activeCol = col;
    s._emit(Events.EnterCell, { sheet: s, sheetName: s.sheetName, row, col });
    s._setUserSelections([span], row, col);
    s.parent?._renderer()?.schedule();
  },
} satisfies ThisType<InteractionState>;
