import type { InteractionState } from './interaction-state.ts';
export const interactionBlockNavigationMethods = {
  /**
   * TASK 106: with a rectangular multi-cell selection and the active cell inside it, Enter/Tab move
   * the ACTIVE cell through the block (down/right, wrapping at the bottom to the next column, at the
   * right edge to the next row) while the block stays selected — the official's "move the selection
   * on Enter" behaviour. Returns false when there is no such block (single cell, whole row/column,
   * active outside the range or a diagonal move), so the caller falls back to a plain move.
   */
  moveActiveInBlock(dr: number, dc: number): boolean {
    const s = this.view.sheet!;
    if (this.drag || (!!dr && !!dc)) return false;
    const ranges = s.getSelections(),
      block = ranges.at(-1);
    if (!block) return false;
    const rows = s.getRowCount(),
      cols = s.getColumnCount();
    const r0 = block.row,
      c0 = block.col,
      rn = block.rowCount,
      cn = block.colCount;
    if ((rn <= 1 && cn <= 1) || (rn < 0 && cn < 0)) return false;
    /* TASK 157 item 4 (`.probe/t157/k27-enter-idle.mjs`, live trial): Enter on an IDLE cell with a
     * WHOLE-COLUMN selection (Ctrl+Space) moves the active cell DOWN and keeps the whole column
     * selected; with a WHOLE-ROW selection (Shift+Space) Enter moves the active cell RIGHT and
     * keeps the row. Ours collapsed the strip to a single cell. The trial measures the strips as
     * [-1, col, 200, 1] / [row, -1, 1, 20]: the axis the strip runs along is open-ended, so the
     * commit-move walks along it (Excel's "Enter moves down the selected strip"). */
    const spansRows = block.row < 0 || rn >= rows; // a WHOLE-COLUMN selection: it spans every row
    const spansCols = block.col < 0 || cn >= cols; // a WHOLE-ROW selection: it spans every column
    // TASK 161 (`.probe/t161/kb.mjs`, Windows, both sides): the WHOLE-SHEET selection (Ctrl+A) keeps the selection on Tab/Enter
    // and walks the active cell through it like any block (Tab -> next column, Enter -> next row).
    if (spansRows && spansCols)
      return this.cycleInBlock(0, 0, rows, cols, dr, dc);
    if (spansRows && cn <= 1) {
      // whole column: Enter/Shift+Enter walk the column; Tab has no column to walk -> plain move
      if (!dc) {
        const column = s.getActiveColumnIndex();
        const nr = s.getActiveRowIndex() + dr;
        if (nr < 0 || nr >= rows) return false;
        s._userMoveActiveCell(nr, column);
        this.anchor = { row: nr, col: column };
        this.view.showCell(nr, column);
        return true;
      }
      return false;
    }
    if (spansCols && rn <= 1) {
      // whole row: Tab/Shift+Tab walk the row, and the trial's Enter moves the active cell RIGHT
      const dcWalk = dr ? 1 : dc;
      if (dcWalk) {
        const row = s.getActiveRowIndex();
        const nc = s.getActiveColumnIndex() + dcWalk;
        if (nc < 0 || nc >= cols) return false;
        s._userMoveActiveCell(row, nc);
        this.anchor = { row, col: nc };
        this.view.showCell(row, nc);
        return true;
      }
      return false;
    }
    if (r0 < 0 || c0 < 0 || rn < 0 || cn < 0) return false;
    return this.cycleInBlock(r0, c0, rn, cn, dr, dc);
  },
} satisfies ThisType<InteractionState>;
