import type { CalcEngine } from './engine.ts';
import { scanCycles } from './eval-cycle-scan.ts';

export function findCycles(engine: CalcEngine, dirty: Set<string>): void {
    // Cycle membership is derived from the formula graph, not from a per-run
    // traversal: a cell that stops being part of a cycle - because its own
    // formula or the formula that closed the loop was removed - leaves
    // `Workbook.getCircularReference`, while a cycle that is still intact stays
    // a member and keeps the values its iterations have accumulated.
    //
    // Tarjan runs once over the full graph and its result is cached until the
    // graph changes (`graphVersion`); repeated value-only recalculations reuse
    // the cache instead of re-traversing, and the scratch state of a scan lives
    // on the FormulaCells (`cyc*` fields, valid while `cycScan` equals the
    // current `cycleScanToken`).
    // Seeds are only tested for membership in the cycle set, never mutated, so
    // they are streamed from `dirty` (which already exists) instead of being
    // copied into a second Set: for an `all` recalculation of 100k formulas
    // without any cycle the copy was a full 100k-entry allocation for nothing.
    let hasSeed = false;
    for (const key of dirty) {
      if (engine.formulas.has(key)) {
        hasSeed = true;
        break;
      }
    }
    const survivors: string[] = [];
    for (const key of engine.cycleCells) {
      if (engine.formulas.has(key)) survivors.push(key);
      else engine.cycleCells.delete(key);
    }
    if (!hasSeed && !survivors.length) {
      engine.cycleCells.clear();
      return;
    }
    let cycles = engine.cachedCycles;
    if (engine.cycleScanVersion !== engine.graphVersion) {
      engine.cycleScanVersion = engine.graphVersion;
      cycles = scanCycles(engine);
    }
    engine.cycleCells.clear();
    if (!cycles.size) return;
    const cycleToken = ++engine.cycleToken;
    for (const key of dirty) {
      if (!cycles.has(key)) continue;
      engine.cycleCells.add(key);
      const cell = engine.formulas.get(key);
      if (cell) cell.cycleAt = cycleToken;
    }
    for (const key of survivors) {
      if (!cycles.has(key)) continue;
      engine.cycleCells.add(key);
      const cell = engine.formulas.get(key);
      if (cell) cell.cycleAt = cycleToken;
    }
}
