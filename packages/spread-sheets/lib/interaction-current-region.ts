import { Range } from './primitives.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionCurrentRegionMethods = {
  /** The trial's "current region" rectangle around (row, col); see selectAllCycle for the rules. */
  currentRegion(row: number, col: number): Range {
    const s = this.view.sheet!;
    const rows = s.getRowCount(),
      cols = s.getColumnCount();
    const filled = (r: number, c: number): boolean => {
      if (r < 0 || c < 0 || r >= rows || c >= cols) return false;
      const value = s.getValue(r, c);
      if (!(value === null || value === undefined || value === '')) return true;
      const formula = s.getFormula(r, c);
      return !(formula === null || formula === undefined || formula === '');
    };
    const grow = (
      startR: number,
      startC: number,
    ): [number, number, number, number] => {
      let r0 = startR,
        r1 = startR,
        c0 = startC,
        c1 = startC;
      for (;;) {
        let changed = false;
        if (r0 > 0) {
          const band = r0 - 1;
          for (
            let c = Math.max(0, c0 - 1);
            c <= Math.min(cols - 1, c1 + 1);
            c++
          )
            if (filled(band, c)) {
              r0 = band;
              changed = true;
              break;
            }
        }
        if (r1 < rows - 1) {
          const band = r1 + 1;
          for (
            let c = Math.max(0, c0 - 1);
            c <= Math.min(cols - 1, c1 + 1);
            c++
          )
            if (filled(band, c)) {
              r1 = band;
              changed = true;
              break;
            }
        }
        if (c0 > 0) {
          const band = c0 - 1;
          for (
            let r = Math.max(0, r0 - 1);
            r <= Math.min(rows - 1, r1 + 1);
            r++
          )
            if (filled(r, band)) {
              c0 = band;
              changed = true;
              break;
            }
        }
        if (c1 < cols - 1) {
          const band = c1 + 1;
          for (
            let r = Math.max(0, r0 - 1);
            r <= Math.min(rows - 1, r1 + 1);
            r++
          )
            if (filled(r, band)) {
              c1 = band;
              changed = true;
              break;
            }
        }
        if (!changed) break;
      }
      return [r0, r1, c0, c1];
    };
    if (filled(row, col)) {
      const [r0, r1, c0, c1] = grow(row, col);
      return new Range(r0, c0, r1 - r0 + 1, c1 - c0 + 1);
    }
    // TASK 161 (`.probe/t161/ca3.mjs`/`ca4.mjs`, Windows, both sides over isolated cells at 1..4 cells away): an EMPTY
    // active cell grows its region from ITSELF through the filled cells that touch it (8-neighbourhood, repeatedly) —
    // `10,4` next to a block gives the block plus its own column, `10,5` (one empty cell away) and `10,6` (the same row as
    // data far to the left) give the whole sheet. Ours used to search the row/column for the nearest filled cell.
    const [r0, r1, c0, c1] = grow(row, col);
    if (r0 === r1 && c0 === c1) return new Range(0, 0, rows, cols);
    return new Range(r0, c0, r1 - r0 + 1, c1 - c0 + 1);
  },
} satisfies ThisType<InteractionState>;
