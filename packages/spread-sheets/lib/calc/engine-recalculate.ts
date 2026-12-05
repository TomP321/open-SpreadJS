import type { Worksheet } from '../model.ts';
import type { CalcEngineManualState } from './engine-manual-state.ts';

export interface EngineRecalculateMethods {
  recalculate(
    _sheet?: Worksheet,
    all?: boolean,
    type?: number,
    onlySheet?: Worksheet,
  ): void;
}

export const engineRecalculateMethods: EngineRecalculateMethods &
  ThisType<CalcEngineManualState> = {
  recalculate(
    _sheet?: Worksheet,
    all = false,
    type?: number,
    onlySheet?: Worksheet,
  ): void {
    if (this.recalculating) return;
    if (this.manual && type === undefined) {
      // Edits/loads while Manual: remember what changed, evaluate only formula cells written now.
      for (const change of this.pending.splice(0)) {
        const key =
          change.key ?? this.key(change.sheet, change.row, change.col);
        this.manualDirty.set(key, change);
        const cell = this.formulas.get(key);
        if (cell) this.computeFormula(cell);
      }
      return;
    }
    if (this.manual && all && !onlySheet) this.manualDirty.clear();
    if (this.manual && type === 2)
      for (const [key, change] of this.manualDirty)
        this.pending.push(change.key ? change : { ...change, key });
    if (this.manual && type === 2) this.manualDirty.clear();
    if (
      !this.pending.length &&
      !all &&
      type === undefined &&
      !this.cycleCells.size &&
      !this.volatileCells.size
    )
      return;
    this.recalculating = true;
    try {
      this.minimal = type === 2;
      const changes = this.pending.splice(0);
      const dirty = this.collectDirty(all, changes, onlySheet);
      if (!dirty.size) return;
      this.findCycles(dirty);
      const topoRun = this.evaluateTopologicalRun(dirty, type);
      const done = new Set<string>();
      if (!topoRun) {
        const deferred = new Set<string>();
        for (const key of dirty) {
          if (this.cycleCells.has(key)) continue;
          const cell = this.formulas.get(key);
          if (
            cell &&
            !deferred.has(key) &&
            this.upstreamFormulas(cell).length === 0
          ) {
            this.computeFormula(cell);
            done.add(key);
            continue;
          }
          this.evaluateFormula(key, done, deferred);
        }
        if (this.cycleCells.size) this.solveCircular(type !== undefined);
        for (const key of deferred)
          if (this.formulas.has(key))
            this.evaluateFormula(key, done, new Set());
      }
      // Re-evaluate formulas that depend on spilled cells whose values changed.
      if (this.spillTouched.size) {
        // The spill pass must see which cells the run already evaluated; the
        // topological pass keeps that in the `doneAt` stamps, so materialize
        // it lazily, only when spills were actually touched this run.
        if (topoRun && this.topoOrder)
          for (const cell of this.topoOrder)
            if (cell.doneAt === this.doneToken) done.add(cell.key);
        const touched = [...this.spillTouched];
        this.spillTouched.clear();
        const extra = new Set<string>();
        for (const key of touched)
          for (const dependent of this.dependentsOf(key))
            if (!done.has(dependent)) extra.add(dependent);
        for (const key of extra) this.evaluateFormula(key, done, new Set());
      }
    } finally {
      this.recalculating = false;
      this.minimal = false;
    }
  },
};
