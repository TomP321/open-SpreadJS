import type { CalcEngine } from './engine.ts';
import { BUCKET } from './deps-range-constants.ts';

export function removeFormula(engine: CalcEngine, key: string): void {
    const cell = engine.formulas.get(key);
    if (!cell) return;
    // Only a real removal changes the graph; bumping `graphVersion` here
    // invalidates the `upstream` cache and the cycle scan, so a no-op removal
    // (the usual `setFormula` into an empty cell) must leave them intact.
    engine.graphVersion++;
    engine.formulas.delete(key);
    if (cell.text.includes('[')) engine.bracketFormulaCount = Math.max(0, engine.bracketFormulaCount - 1);
    const sheetId = engine.sheetId(cell.sheet);
    engine.bySheet.get(sheetId)?.delete(`${cell.row}:${cell.col}`);
    engine.unindexFormula(sheetId, cell.row, cell.col, key);
    for (const dep of cell.cellDeps) {
      const existing = engine.cellDependents.get(dep);
      if (existing === undefined) continue;
      if (typeof existing === 'string') {
        if (existing === key) engine.cellDependents.delete(dep);
        continue;
      }
      existing.delete(key);
      if (existing.size === 1) {
        const [only] = existing;
        engine.cellDependents.set(dep, only!);
      } else if (!existing.size) engine.cellDependents.delete(dep);
    }
    for (let index = 0; index < cell.rangeDeps.length; index++) {
      const id = `${key}|${index}`;
      const entry = engine.rangeEntries.get(id);
      engine.rangeEntries.delete(id);
      if (!entry) continue;
      switch (true) {
        case entry.r1 === entry.r2:
          engine.singleRowRanges.get(entry.sheetId)?.get(entry.r1)?.delete(entry);
          break;
        case entry.c1 === entry.c2:
          engine.columnRanges.get(entry.sheetId)?.get(entry.c1)?.delete(entry);
          break;
        case Boolean(entry.long): {
          const list = engine.longRanges.get(entry.sheetId)!;
          const position = list.indexOf(entry);
          if (position >= 0) list.splice(position, 1);
          break;
        }
        default: {
          const buckets = engine.rowBuckets.get(entry.sheetId)!;
          for (let row = entry.r1; row <= entry.r2; row += BUCKET) buckets.get(Math.floor(row / BUCKET))?.delete(entry);
        }
      }
    }
    engine.cycleCells.delete(key);
    engine.volatileCells.delete(key);
    if (cell.spill) engine.clearSpill(cell);
}
