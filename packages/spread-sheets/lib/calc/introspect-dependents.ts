import type { CalcEngine } from './engine.ts';
import type { Worksheet } from '../model.ts';
import type { CellsInfo } from './introspect-types.ts';
import { WHOLE } from './introspect-types.ts';
import { forEachIndexEntry } from './engine-deps.ts';

/**
 * Every formula cell that reads the given cell.
 *
 * The trial lists the cells that name it directly (`=A1*2`, `=A1#`) first, in
 * the order their formulas were registered, and then the cells that read it
 * through a range (`=SUM(A1:B2)`, `=SUM(A:A)`), again in registration order.
 * Row or column `-1` selects the whole column or row, the same wildcard the
 * trial answers for those arguments.
 */
export function dependentsOfCell(
  engine: CalcEngine,
  sheet: Worksheet,
  row: number,
  col: number,
): CellsInfo[] {
  // The trial writes a whole-column reference with row `-1` and a whole-row
  // reference with column `-1`, so `getDependents(-1, c)` means "every formula
  // that reads the whole column c" and `getDependents(r, -1)` the row version.
  const queryWholeColumn = row === WHOLE;
  const queryWholeRow = col === WHOLE;
  if (!queryWholeColumn && (row < 0 || row >= sheet.getRowCount())) return [];
  if (!queryWholeRow && (col < 0 || col >= sheet.getColumnCount())) return [];
  const key = engine.key(sheet, row, col);
  const out: CellsInfo[] = [];
  const seen = new Set<string>();
  const push = (formulaKey: string): void => {
    if (seen.has(formulaKey)) return;
    const cell = engine.formulas.get(formulaKey);
    if (!cell) return;
    seen.add(formulaKey);
    out.push({
      row: cell.row,
      col: cell.col,
      rowCount: 1,
      colCount: 1,
      sheetName: cell.sheet.name(),
    });
  };
  // 1. Direct single-cell references, in registration order. A link that comes
  // from a defined name is registered with the coordinates the name resolves to
  // at the cell that uses it, so the trial's `getDependents` result appears
  // here without extra filtering.
  const direct = engine.cellDependents.get(key);
  forEachIndexEntry(direct, push);
  if (queryWholeColumn || queryWholeRow) {
    // Only formulas whose reference covers the whole column (or row) match.
    const sheetIdForQuery = engine.sheetId(sheet);
    const matches: { order: number; index: number; key: string }[] = [];
    for (const [id, entry] of engine.rangeEntries) {
      if (entry.sheetId !== sheetIdForQuery || !entry.whole) continue;
      if (queryWholeColumn && !queryWholeRow) {
        if (entry.whole !== 'col' || entry.c1 > col || entry.c2 < col) continue;
      } else if (queryWholeRow && !queryWholeColumn) {
        if (entry.whole !== 'row' || entry.r1 > row || entry.r2 < row) continue;
      } else continue;
      const owner = engine.formulas.get(entry.key);
      if (!owner) continue;
      matches.push({
        order: owner.order,
        index: Number(id.slice(entry.key.length + 1)),
        key: owner.key,
      });
    }
    matches.sort((a, b) => a.order - b.order || a.index - b.index);
    for (const item of matches) push(item.key);
    return out;
  }
  // 2. Range references, ordered by the registration order of their formula.
  const sheetId = engine.sheetId(sheet);
  const entries = new Map<
    string,
    { order: number; index: number; key: string }
  >();
  const collect = (
    candidate:
      | {
          id: string;
          key: string;
          r1: number;
          c1: number;
          r2: number;
          c2: number;
        }
      | undefined,
  ): void => {
    if (!candidate) return;
    if (
      candidate.r1 > row ||
      candidate.r2 < row ||
      candidate.c1 > col ||
      candidate.c2 < col
    )
      return;
    const formula = engine.formulas.get(candidate.key);
    if (!formula) return;
    const index = Number(candidate.id.slice(candidate.key.length + 1));
    entries.set(candidate.id, {
      order: formula.order,
      index,
      key: candidate.key,
    });
  };
  for (const entry of engine.columnRanges.get(sheetId)?.get(col) ?? [])
    collect(entry);
  for (const entry of engine.singleRowRanges.get(sheetId)?.get(row) ?? [])
    collect(entry);
  for (const entry of engine.rowBuckets
    .get(sheetId)
    ?.get(Math.floor(row / 64)) ?? [])
    collect(entry);
  for (const entry of engine.longRanges.get(sheetId) ?? []) collect(entry);
  const ordered = [...entries.values()].sort(
    (a, b) => a.order - b.order || a.index - b.index,
  );
  for (const entry of ordered) push(entry.key);
  return out;
}
