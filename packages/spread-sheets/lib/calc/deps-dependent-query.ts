import type { CalcEngine, FormulaCell } from './engine.ts';
import { forEachIndexEntry } from './deps-formula-index.ts';
import { BUCKET } from './deps-range-constants.ts';

export function dependentsOf(engine: CalcEngine, key: string): string[] {
  const result: string[] = [];
  forEachDependent(engine, key, (dependent) => result.push(dependent));
  return result;
}

/**
 * Iterates the formula cells reading `key` without materialising an array.
 * With no range entries registered the reverse-edge table is the complete
 * dependent set, which skips the key parsing and the four range-index lookups
 * per cell - the hot path for chained formulas (100k-cell recalculation).
 */
export function forEachDependent(
  engine: CalcEngine,
  key: string,
  visit: (dependent: string) => void,
): void {
  const direct = engine.cellDependents.get(key);
  forEachIndexEntry(direct, visit);
  if (!engine.rangeEntries.size) return;
  const [sheetIdText, rowText, colText] = key.split(':');
  const sheetId = Number(sheetIdText);
  const row = Number(rowText);
  const col = Number(colText);
  const column = engine.columnRanges.get(sheetId)?.get(col);
  if (column)
    for (const entry of column)
      if (entry.r1 <= row && entry.r2 >= row) visit(entry.key);
  const singleRow = engine.singleRowRanges.get(sheetId)?.get(row);
  if (singleRow)
    for (const entry of singleRow)
      if (entry.c1 <= col && entry.c2 >= col) visit(entry.key);
  const bucket = engine.rowBuckets.get(sheetId)?.get(Math.floor(row / BUCKET));
  if (bucket)
    for (const entry of bucket) {
      if (
        entry.r1 <= row &&
        entry.r2 >= row &&
        entry.c1 <= col &&
        entry.c2 >= col
      )
        visit(entry.key);
    }
  const long = engine.longRanges.get(sheetId);
  if (long)
    for (const entry of long)
      if (
        entry.r1 <= row &&
        entry.r2 >= row &&
        entry.c1 <= col &&
        entry.c2 >= col
      )
        visit(entry.key);
}

export function upstreamFormulas(
  engine: CalcEngine,
  cell: FormulaCell,
): FormulaCell[] {
  if (cell.upstream && cell.upstreamVersion === engine.graphVersion)
    return cell.upstream;
  const result: FormulaCell[] = [];
  for (const dependency of cell.cellDeps) {
    const formula = engine.formulas.get(dependency);
    if (formula) result.push(formula);
  }
  for (const dep of cell.rangeDeps) result.push(...engine.formulasInRange(dep));
  cell.upstream = result;
  cell.upstreamVersion = engine.graphVersion;
  return result;
}
