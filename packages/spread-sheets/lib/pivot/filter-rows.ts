import type { PivotCache } from './cache.ts';
/**
 * Rows matching every (field, item) constraint given as a path of
 * [fieldName, itemText] pairs (null item = any).
 */
export function filterRows(
  cache: PivotCache,
  path: readonly (readonly [string, string | null])[],
): number[] {
  let rows: number[] | null = null;
  for (const [fieldName, item] of path) {
    const index = cache.fieldIndex.get(fieldName);
    if (index === undefined) return [];
    const field = cache.fields[index]!;
    const matched: number[] = [];
    if (item == null) {
      for (const bucket of field.buckets) matched.push(...bucket);
    } else {
      const itemIdx = field.itemIndex.get(item);
      const bucket = itemIdx === undefined ? undefined : field.buckets[itemIdx];
      if (bucket) matched.push(...bucket);
    }
    matched.sort((a, b) => a - b);
    if (rows === null) rows = matched;
    else rows = intersect(rows, matched);
    if (!rows.length) break;
  }
  return rows ?? Array.from({ length: cache.rows.length }, (_, i) => i);
}

function intersect(a: number[], b: number[]): number[] {
  const set = new Set(a.length <= b.length ? a : b);
  const other = a.length <= b.length ? b : a;
  return other.filter((x) => set.has(x)).sort((x, y) => x - y);
}
