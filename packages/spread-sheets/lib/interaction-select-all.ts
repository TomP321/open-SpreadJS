import { Range } from './primitives.ts';
import { Events } from './events.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionSelectAllMethods = {
  /**
   * TASK 110 Cmd/Ctrl+A "current region" cycle, measured on the trial (Mac-simulated page, fresh
   * sheets, API-driven selection state). Three-state machine keyed on the CURRENT selection:
   *  - selection == whole sheet  -> select the current region (or the single active cell when the
   *    region itself covers the whole sheet: the trial toggles all-cells <-> active cell);
   *  - selection == the region   -> select the whole sheet;
   *  - anything else (a single cell, a foreign block) -> select the region (whole sheet when the
   *    active cell has no data in any of the four directions).
   * Region semantics (all trial measurements reproduced by `test/select-all-region.test.ts`):
   * a filled active cell grows its rectangle outward while the next band (checked one row/column
   * wide, extended by one cell at the corners so diagonally touching blocks bridge, like Excel)
   * contains any non-empty cell. An EMPTY active cell scans its own row/column in all four
   * directions for the first non-empty cell; every hit grows its own region and the result is the
   * bounding rectangle of those regions plus the active cell itself; no hit means the whole sheet.
   */
  selectAllCycle(): void {
    const s = this.view.sheet!;
    const rows = s.getRowCount(),
      cols = s.getColumnCount();
    const isWhole = (r: Range): boolean =>
      r.row <= 0 &&
      r.col <= 0 &&
      (r.rowCount < 0 || r.rowCount >= rows) &&
      (r.colCount < 0 || r.colCount >= cols);
    const sels = s.getSelections();
    const one = sels.length === 1 ? sels[0] : undefined;
    const activeRow = s.getActiveRowIndex(),
      activeCol = s.getActiveColumnIndex();
    // TASK 138 (battery `s-ctrl-a-*`, Windows): the Ctrl+A cycle fires NO public Selection pair
    // on the trial; every press announces itself exactly as `ActiveCellChanged(new selection
    // top-left)` followed by `ActiveCellChanged(active)` — the active cell never moves (even for
    // the whole-sheet selection), and both events fire even when the two cells are the same.
    const apply = (range: Range, actRow: number, actCol: number): void => {
      s._setUserSelections([range], actRow, actCol, { silent: true });
      const tlRow = Math.max(0, range.row),
        tlCol = Math.max(0, range.col);
      s._emit(Events.ActiveCellChanged, { sheet: s, row: tlRow, col: tlCol });
      s._emit(Events.ActiveCellChanged, { sheet: s, row: actRow, col: actCol });
    };
    const wholeRange = () => new Range(-1, -1, rows, cols);
    // TASK 138 (battery `s-ctrl-a-table-*`): inside a table the trial cycles
    // table-data-only -> table-with-header -> whole sheet (active cell unchanged).
    const table = s.tables.find(activeRow, activeCol);
    if (table) {
      const full = table.range();
      const dataRange = table.dataRange ? table.dataRange() : full;
      const same = (a: Range | undefined, b: Range): boolean =>
        !!a &&
        a.row === b.row &&
        a.col === b.col &&
        a.rowCount === b.rowCount &&
        a.colCount === b.colCount;
      switch (true) {
        case same(one, wholeRange()):
          apply(dataRange, activeRow, activeCol);
          break;
        case same(one, dataRange):
          apply(full, activeRow, activeCol);
          break;
        case same(one, full):
          apply(wholeRange(), activeRow, activeCol);
          break;
        default:
          apply(dataRange, activeRow, activeCol);
      }
      return;
    }
    let region = this.currentRegion(activeRow, activeCol);
    // An empty sheet: Ctrl+A goes to the whole sheet at once (TASK 112). An empty active cell away from data also goes to the
    // whole sheet first (TASK 110; re-checked by the supervisor on the official page: D4 empty, data in A1:B2 -> [-1,-1,200,20]).
    if (s._usedRange().row < 0) region = wholeRange();
    const regionWhole = isWhole(region);
    // The official reports a whole-sheet selection as [-1, -1, rowCount, colCount] (measured: [-1,-1,200,20]).
    if (regionWhole) region = wholeRange();
    const wholeSelected = sels.length === 1 && isWhole(sels[0]);
    if (wholeSelected) {
      if (regionWhole)
        apply(new Range(activeRow, activeCol, 1, 1), activeRow, activeCol);
      else
        apply(
          new Range(region.row, region.col, region.rowCount, region.colCount),
          activeRow,
          activeCol,
        );
      return;
    }
    const matchesRegion =
      !!one &&
      !regionWhole &&
      one.row === region.row &&
      one.col === region.col &&
      one.rowCount === region.rowCount &&
      one.colCount === region.colCount;
    if (matchesRegion) apply(wholeRange(), activeRow, activeCol);
    else
      apply(
        new Range(region.row, region.col, region.rowCount, region.colCount),
        activeRow,
        activeCol,
      );
  },
} satisfies ThisType<InteractionState>;
