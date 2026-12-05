import type { PivotTableState } from './pivot-table-state.ts';
export interface RawCacheItems {
  items: string[];
  index: Map<string, number>;
}

export function cacheRawItems(this: PivotTableState): {
  rawItems: Map<string, RawCacheItems>;
  numberGrouped: Set<string>;
} {
  // Raw item lists for number-grouped origin fields (auto-bounds keep them).
  const rawItems = new Map<
    string,
    { items: string[]; index: Map<string, number> }
  >();
  const numberGrouped = new Set<string>();
  for (const [name, derived] of this.derived) {
    if (derived.kind !== 'number') continue;
    numberGrouped.add(name);
    const index = this.cache.fieldIndex.get(name);
    if (index === undefined) continue;
    const items: string[] = [];
    const map = new Map<string, number>();
    for (const row of this.cache.rows) {
      const value = row[index];
      if (value == null || value === '') continue;
      const key =
        value instanceof Date ? String(value.getTime()) : String(value);
      if (!map.has(key)) {
        map.set(key, items.length);
        items.push(key);
      }
    }
    rawItems.set(name, { items, index: map });
  }
  return { rawItems, numberGrouped };
}
