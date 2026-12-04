import type { CalcEngine, FormulaCell, RangeDep, RangeEntry } from './engine.ts';
import type { Worksheet } from '../worksheet.ts';
import { LONG_RANGE_ROWS, BUCKET } from './deps-range-constants.ts';

export function addRangeDependency(
  engine: CalcEngine,
  cell: FormulaCell,
  sheet: Worksheet,
  r1: number,
  c1: number,
  r2: number,
  c2: number,
  whole?: 'col' | 'row',
): void {
    const ownId = engine.sheetId(sheet);
    if (r1 > r2) [r1, r2] = [r2, r1];
    if (c1 > c2) [c1, c2] = [c2, c1];
    if (r1 === r2 && c1 === c2 && !whole) {
      engine.addCellDependency(cell, engine.keyFor(ownId, r1, c1));
      return;
    }
    const dep: RangeDep = { sheetId: ownId, r1, c1, r2, c2 };
    if (whole) dep.whole = whole;
    cell.rangeDeps.push(dep);
    const index = cell.rangeDeps.length - 1;
    const entry: RangeEntry = {
      ...dep,
      id: `${cell.key}|${index}`,
      key: cell.key,
      long: r2 - r1 + 1 > LONG_RANGE_ROWS,
    };
    engine.rangeEntries.set(entry.id, entry);
    switch (true) {
      case r1 === r2: {
        let rows = engine.singleRowRanges.get(ownId);
        if (!rows) engine.singleRowRanges.set(ownId, (rows = new Map()));
        let set = rows.get(r1);
        if (!set) rows.set(r1, (set = new Set()));
        set.add(entry);
        break;
      }
      case c1 === c2: {
        let columns = engine.columnRanges.get(ownId);
        if (!columns) engine.columnRanges.set(ownId, (columns = new Map()));
        let set = columns.get(c1);
        if (!set) columns.set(c1, (set = new Set()));
        set.add(entry);
        break;
      }
      case Boolean(entry.long):
        engine.longRanges.get(ownId)!.push(entry);
        break;
      default: {
        const buckets = engine.rowBuckets.get(ownId)!;
        for (let row = r1; row <= r2; row += BUCKET) {
          const bucket = Math.floor(row / BUCKET);
          let set = buckets.get(bucket);
          if (!set) buckets.set(bucket, (set = new Set()));
          set.add(entry);
        }
      }
    }
}
