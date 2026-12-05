import type { InteractionState } from './interaction-state.ts';
import type { CommandManager } from './commands.ts';
import type { Worksheet } from './worksheet.ts';
import { Range } from './primitives.ts';
import { GC } from './generated/enums.ts';
export function registerEdgeKeys(
  this: InteractionState,
  cm: CommandManager,
  commandJump: (s: Worksheet, r: number, c: number) => void,
  commandExtend: (s: Worksheet, range: Range) => void,
): void {
  /* TASK 110 (trial-measured, row with filled runs 1..4 and 10..12): Ctrl+Right from 1 -> 4 (edge of
   * the filled run), 4 -> 10 (first filled of the next run), 10 -> 12, 12 -> 19 (sheet edge); from an
   * EMPTY cell the chord lands on the first filled cell in the direction (5 -> 4, 9 -> 4) or the sheet
   * edge when no data follows (13 -> 19). Shift+chord extends the selection to the landing cell
   * (measured selection [2,5,1,15] active (2,5) from (2,19)). With a multi-cell block selection that
   * contains the active cell, Ctrl+arrows move the ACTIVE cell to the block edge instead (trial: active
   * 5 of block [2,5,1,15] stays at 5 on Ctrl+Left — the TASK 106 selection-cycling family). */
  const edgeJump = (dr: number, dc: number, extend: boolean): boolean => {
    const s = this.view.sheet!;
    const row = s.getActiveRowIndex(),
      col = s.getActiveColumnIndex();
    if (row < 0 || col < 0) {
      this.navigate(dr, dc);
      return true;
    }
    const rows = s.getRowCount(),
      cols = s.getColumnCount();
    const filled = (r: number, c: number) => {
      const v = s.getValue(r, c);
      return v !== null && v !== undefined && v !== '';
    };
    const block = s.getSelections().at(-1);
    if (
      !extend &&
      block &&
      block.row >= 0 &&
      block.col >= 0 &&
      (block.rowCount > 1 || block.colCount > 1) &&
      block.contains(row, col)
    ) {
      const br1 = block.row + block.rowCount - 1,
        bc1 = block.col + block.colCount - 1;
      let targetRow = row,
        targetCol = col;
      if (dr > 0) targetRow = br1;
      else if (dr < 0) targetRow = block.row;
      if (dc > 0) targetCol = bc1;
      else if (dc < 0) targetCol = block.col;
      s._userMoveActiveCell(targetRow, targetCol);
      this.anchor = { row: targetRow, col: targetCol };
      this.view.showCell(targetRow, targetCol);
      return true;
    }
    const inRange = (r: number, c: number) =>
      r >= 0 && r < rows && c >= 0 && c < cols;
    const edgeCell = () => {
      let edgeRow = row,
        edgeCol = col;
      if (dr > 0) edgeRow = rows - 1;
      else if (dr < 0) edgeRow = 0;
      if (dc > 0) edgeCol = cols - 1;
      else if (dc < 0) edgeCol = 0;
      return { row: edgeRow, col: edgeCol };
    };
    // TASK 138 (battery `n-ctrl-down-hidden`/`n-ctrl-up`, Windows): the trial's data-edge jump
    // never LANDS on a hidden row/column — a hidden cell counts neither as data to stop at nor
    // as a run member; the jump runs over hidden rows/columns to the next visible filled cell.
    const hidden = (r: number, c: number) =>
      !s.getRowVisible(r, GC.Spread.Sheets.SheetArea.viewport) ||
      !s.getColumnVisible(c, GC.Spread.Sheets.SheetArea.viewport);
    const candidate = (r: number, c: number) => inRange(r, c) && !hidden(r, c);
    const filled2 = (r: number, c: number) => !hidden(r, c) && filled(r, c);
    let r = row,
      c = col;
    const next = () => ({ row: r + dr, col: c + dc });
    let n = next();
    if (candidate(n.row, n.col) && filled2(r, c) && filled2(n.row, n.col)) {
      while (candidate(n.row, n.col) && filled2(n.row, n.col)) {
        r = n.row;
        c = n.col;
        n = next();
      } // run to its edge
    } else {
      while (inRange(n.row, n.col) && !filled2(n.row, n.col)) {
        r = n.row;
        c = n.col;
        n = next();
      } // over the empty stretch (hidden cells are skipped, never a stop)
      if (candidate(n.row, n.col)) {
        r = n.row;
        c = n.col;
      } // first visible filled cell in the direction
      else {
        const e = edgeCell();
        if (!inRange(r, c) || !filled2(r, c)) {
          r = e.row;
          c = e.col;
        }
      } // no data ahead: the sheet edge
    }
    if (extend) {
      /* TASK 120 (measured live on `?side=official&platform=win`, Regions sheet):
       * - with a block selection that contains the active cell, Ctrl+Shift+arrows extend the
       *   WHOLE block to the landing cell (F1:F5 + Ctrl+Shift+Left -> A1:F5, active stays on F5);
       *   the plain anchor-bbox (`selectTo`) collapsed that to the anchor row.
       * - Shrink rule: when the active cell sits ON the block edge in the pressed direction and
       *   the block extends on the opposite side, the chord un-selects from that far side down
       *   to the active row/column (A1:F5 + Ctrl+Shift+Left + Ctrl+Shift+Down -> row 5 A5:F5;
       *   all-sheets + Ctrl+Shift+Down -> row 200; + Ctrl+Shift+Right -> single T200). */
      const sels = s.getSelections();
      const last = sels.at(-1);
      if (last && last.row >= 0 && last.col >= 0 && last.contains(row, col)) {
        const top = last.row,
          bottom = last.row + last.rowCount - 1,
          left = last.col,
          right = last.col + last.colCount - 1;
        let range: Range;
        switch (true) {
          case dr < 0 && top === row && row < bottom:
            range = new Range(top, left, row - top + 1, right - left + 1);
            break;
          case dr > 0 && bottom === row && top < row:
            range = new Range(row, left, bottom - row + 1, right - left + 1);
            break;
          case dc < 0 && left === col && col < right:
            range = new Range(top, left, bottom - top + 1, col - left + 1);
            break;
          case dc > 0 && right === col && left < col:
            range = new Range(top, col, bottom - top + 1, right - col + 1);
            break;
          default: {
            const unionTop = Math.min(top, r),
              unionBottom = Math.max(bottom, r),
              unionLeft = Math.min(left, c),
              unionRight = Math.max(right, c);
            range = new Range(
              unionTop,
              unionLeft,
              unionBottom - unionTop + 1,
              unionRight - unionLeft + 1,
            );
          }
        }
        commandExtend(s, range);
        this.anchor = { row, col };
      } else {
        // TASK 138 (battery `s-ctrl-shift-right`/`s-ctrl-shift-down`, Windows): the trial fires
        // NO Selection pair for the Ctrl+Shift+arrow extension of a single-cell selection.
        const range = new Range(
          Math.min(this.anchor.row, r),
          Math.min(this.anchor.col, c),
          Math.abs(r - this.anchor.row) + 1,
          Math.abs(c - this.anchor.col) + 1,
        );
        commandExtend(s, range);
      }
    } else {
      commandJump(s, r, c);
    }
    this.view.showCell(r, c);
    return true;
  };
  const directions: [number, number, number, string][] = [
    [37, 0, -1, 'Left'],
    [38, -1, 0, 'Up'],
    [39, 0, 1, 'Right'],
    [40, 1, 0, 'Down'],
  ];
  for (const [key, dr, dc, direction] of directions)
    for (const extend of [false, true]) {
      cm.register(
        `navigationEdge${direction}${extend ? 'Selection' : ''}`,
        { execute: () => edgeJump(dr, dc, extend) },
        key,
        true,
        extend,
      );
    }
}
