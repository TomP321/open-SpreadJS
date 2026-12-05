import type { Range } from '../primitives.ts';
import type { PivotTable } from './pivot-table.ts';
import type { IPivotAreasCollection } from './types.ts';
export function findPivotTable(
  tables: PivotTable[],
  r: number,
  c: number,
): PivotTable {
  for (const table of tables) {
    const range = table.getRange();
    const areas = [range.page, range.content];
    for (const area of areas) if (area && area.contains(r, c)) return table;
  }
  // The public return type is non-nullable, but a missing pivot returns null at runtime.
  return null as never;
}
export function getRangePivotAreas(
  tables: PivotTable[],
  range: Range,
): IPivotAreasCollection {
  const out: IPivotAreasCollection = {};
  for (const table of tables) {
    const areas = table._rangeAreas(range);
    if (areas.length) out[String(table.name())] = areas;
  }
  return out;
}
