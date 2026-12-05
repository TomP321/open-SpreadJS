import { Range } from './primitives.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionNavigateMethods = {
  navigate(dr: number, dc: number, extend = false, edge = false): void {
    const s = this.view.sheet;
    if (!s) return;
    const ranges = s.getSelections(),
      previous = ranges.at(-1);
    // TASK 103 (official keyboard battery): a whole-axis selection extends along its own axis
    // (whole rows/whole columns, active cell stays on the anchor); the cross axis and a fully
    // whole selection are a no-op; a plain (non-extend) arrow collapses to one cell (handled below).
    if (
      extend &&
      !edge &&
      !this.drag &&
      previous &&
      (previous.row < 0 || previous.col < 0)
    ) {
      const R = s.getRowCount(),
        C = s.getColumnCount();
      const ar = s.getActiveRowIndex(),
        ac = s.getActiveColumnIndex();
      if (previous.row < 0 && previous.col < 0) return;
      if (previous.col < 0 && dr) {
        const span = previous.rowCount < 0 ? R : previous.rowCount;
        const anchorRow =
          this.anchor &&
          this.anchor.row >= previous.row &&
          this.anchor.row < previous.row + span
            ? this.anchor.row
            : ar;
        const far =
          previous.row === anchorRow ? previous.row + span - 1 : previous.row;
        const next = Math.max(0, Math.min(R - 1, far + dr));
        const top = Math.min(anchorRow, next),
          bottom = Math.max(anchorRow, next);
        const others = ranges.length > 1 ? ranges.slice(0, -1) : [];
        s._setUserSelections(
          [...others, new Range(top, -1, bottom - top + 1, C)],
          anchorRow,
          ac,
        );
        this.view.showCell(anchorRow, ac);
        return;
      }
      if (previous.row < 0 && dc) {
        const span = previous.colCount < 0 ? C : previous.colCount;
        const anchorCol =
          this.anchor &&
          this.anchor.col >= previous.col &&
          this.anchor.col < previous.col + span
            ? this.anchor.col
            : ac;
        const far =
          previous.col === anchorCol ? previous.col + span - 1 : previous.col;
        const next = Math.max(0, Math.min(C - 1, far + dc));
        const left = Math.min(anchorCol, next),
          right = Math.max(anchorCol, next);
        const others = ranges.length > 1 ? ranges.slice(0, -1) : [];
        s._setUserSelections(
          [...others, new Range(-1, left, R, right - left + 1)],
          ar,
          anchorCol,
        );
        this.view.showCell(ar, anchorCol);
        return;
      }
      if ((previous.col < 0 && dc) || (previous.row < 0 && dr)) return;
    }
    let row: number;
    if (extend && previous && this.drag?.kind !== 'select')
      row =
        this.anchor.row === previous.row
          ? previous.row + previous.rowCount - 1
          : previous.row;
    else row = s.getActiveRowIndex();
    let col: number;
    if (extend && previous)
      col =
        this.anchor.col === previous.col
          ? previous.col + previous.colCount - 1
          : previous.col;
    else col = s.getActiveColumnIndex();
    if (edge) {
      const limit = dr ? s.getRowCount() : s.getColumnCount(),
        direction = Math.sign(dr || dc);
      let index = dr ? row : col;
      const nonempty = (i: number) =>
        s.getValue(dr ? i : row, dr ? col : i) != null;
      const initial = nonempty(index),
        next = index + direction;
      if (next >= 0 && next < limit) {
        const contiguous = initial && nonempty(next);
        index = next;
        while (
          index + direction >= 0 &&
          index + direction < limit &&
          (contiguous ? nonempty(index + direction) : !nonempty(index))
        )
          index += direction;
      }
      if (dr) row = index;
      else col = index;
    } else {
      const span = s.getSpan(row, col);
      if (span && dr) row = dr > 0 ? span.row + span.rowCount : span.row - 1;
      else row += dr;
      if (span && dc) col = dc > 0 ? span.col + span.colCount : span.col - 1;
      else col += dc;
    }
    row = Math.max(0, Math.min(s.getRowCount() - 1, row));
    col = Math.max(0, Math.min(s.getColumnCount() - 1, col));
    const raxis = s._rowLayout(),
      caxis = s._columnLayout();
    while (row >= 0 && row < raxis.count && !raxis.getSize(row))
      row += dr < 0 ? -1 : 1;
    while (col >= 0 && col < caxis.count && !caxis.getSize(col))
      col += dc < 0 ? -1 : 1;
    if (row < 0 || row >= raxis.count || col < 0 || col >= caxis.count) return;
    this.selectTo(row, col, extend);
    this.view.showCell(row, col);
  },
} satisfies ThisType<InteractionState>;
export interface InteractionNavigateApi {
  navigate(dr: number, dc: number, extend?: boolean, edge?: boolean): void;
}
