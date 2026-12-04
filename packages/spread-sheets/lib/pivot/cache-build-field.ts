import type { CacheField } from './engine-model.ts';
import { PivotDataType } from './types.ts';
export function buildCacheField(this: { rows: unknown[][] }, name: string, col: number): CacheField {
  const items: string[] = [];
  const itemIndex = new Map<string, number>();
  const buckets: number[][] = [];
  let numbers = 0, dates = 0, nonEmpty = 0, blanks = 0;
  let min = Infinity, max = -Infinity;
  const numericKeys = new Set<string>();
  // Trial semantics: empty-string cells never take part in the column type
  // detection; they end up a trailing `m` entity on numeric columns and a
  // regular `''` item on text columns (null/undefined is always missing).
  let emptyCells = 0;
  for (let r = 0; r < this.rows.length; r++) {
    const value = this.rows[r]?.[col];
    if (value == null) { blanks++; continue; }
    if (value === '') { emptyCells++; continue; }
    nonEmpty++;
    let key: string;
    if (typeof value === 'number') {
      numbers++;
      key = String(value);
      numericKeys.add(key);
      if (value < min) min = value;
      if (value > max) max = value;
    } else if (value instanceof Date) {
      dates++;
      key = String(value.getTime());
    } else {
      key = String(value);
    }
    let idx = itemIndex.get(key);
    if (idx === undefined) {
      idx = items.length;
      itemIndex.set(key, idx);
      items.push(key);
      buckets.push([]);
    }
    buckets[idx]!.push(r);
  }
  const dataType = nonEmpty === 0 ? PivotDataType.string
    : numbers === nonEmpty ? PivotDataType.number
    : dates === nonEmpty ? PivotDataType.date
    : PivotDataType.string;
  if (dataType === PivotDataType.number) blanks += emptyCells;
  else if (emptyCells > 0 && !itemIndex.has('')) {
    itemIndex.set('', items.length);
    items.push('');
    buckets.push([]);
    for (let r = 0; r < this.rows.length; r++) if (this.rows[r]?.[col] === '') buckets[buckets.length - 1]!.push(r);
  }
  const field: CacheField = { name, dataType, items, itemIndex, buckets };
  if (dataType === PivotDataType.number) { field.min = min; field.max = max; }
  if (blanks > 0) field.blanks = blanks;
  if (numericKeys.size && dataType !== PivotDataType.number) field.numericKeys = numericKeys;
  return field;
}
