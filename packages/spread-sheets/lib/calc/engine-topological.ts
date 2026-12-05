import type { FormulaCell } from './engine-types.ts';
import type { CalcEngine } from './engine.ts';

export interface EngineTopologicalMethods {
  /**
   * Evaluates the dirty cells by a single scan of the cached topological order
   * (every cell's precedents appear before it), which replaces the per-key
   * `done`/`deferred`/`upstream` work of the generic walk with integer stamp
   * comparisons. Used for a whole-workbook calculation and for dirty sets that
   * cover enough of the graph for the scan to beat the per-cell graph walks;
   * small dirty sets keep the graph walk so the cost stays proportional to the
   * changes. Returns `false` when no fresh topological order is available (or
   * the set is small) and the caller must use the generic walk.
   */
  evaluateTopologicalRun(dirty: Set<string>, type?: number): boolean;
}

export const engineTopologicalMethods: EngineTopologicalMethods &
  ThisType<CalcEngine> = {
  evaluateTopologicalRun(dirty: Set<string>, type?: number): boolean {
    const order = this.topoOrder;
    if (!order || this.topoVersion !== this.graphVersion) return false;
    const size = order.length;
    if (size > 32 && dirty.size * 16 < size) return false;
    const dirtyAt = this.dirtyToken;
    const cycleAt = this.cycleToken;
    const run = ++this.doneToken;
    const hasCycles = this.cycleCells.size > 0;
    let afterCycle: FormulaCell[] | undefined;
    for (const cell of order) {
      if (cell.dirtyAt !== dirtyAt) continue;
      if (cell.cycleAt === cycleAt) continue; // `solveCircular` evaluates cycle cells
      if (hasCycles) {
        // Blocked when a dirty precedent has not been computed yet: it either
        // waits behind a cycle (the cycle is solved by `solveCircular` after
        // this scan) or is itself waiting in `afterCycle` - topological order
        // guarantees it is evaluated first there.
        const upstream = cell.upstream;
        let blocked = false;
        if (upstream)
          for (const dependency of upstream)
            if (dependency.dirtyAt === dirtyAt && dependency.doneAt !== run) {
              blocked = true;
              break;
            }
        if (blocked) {
          (afterCycle ??= []).push(cell);
          continue;
        }
      }
      cell.doneAt = run;
      this.computeFormula(cell);
    }
    if (hasCycles) this.solveCircular(type !== undefined);
    if (afterCycle)
      for (const cell of afterCycle)
        if (this.formulas.has(cell.key)) {
          cell.doneAt = run;
          this.computeFormula(cell);
        }
    return true;
  },
};
