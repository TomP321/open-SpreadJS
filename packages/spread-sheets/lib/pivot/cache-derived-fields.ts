import type { CacheField } from './engine-model.ts';
import type { PivotCache } from './cache.ts';
import type { PivotDataType } from './types.ts';
export function addDerivedField(
  this: PivotCache,
  name: string,
  column: (string | null)[],
  dataType: PivotDataType,
  itemsOverride?: string[],
): void {
  let index = this.fieldIndex.get(name);
  const field: CacheField = {
    name,
    dataType,
    items: [],
    itemIndex: new Map(),
    buckets: [],
    column,
  };
  for (const item of itemsOverride ?? []) {
    if (field.itemIndex.has(item)) continue;
    field.itemIndex.set(item, field.items.length);
    field.items.push(item);
    field.buckets.push([]);
  }
  for (let r = 0; r < this.rows.length; r++) {
    const text = column[r];
    if (text == null) continue;
    let idx = field.itemIndex.get(text);
    if (idx === undefined) {
      idx = field.items.length;
      field.itemIndex.set(text, idx);
      field.items.push(text);
      field.buckets.push([]);
    }
    field.buckets[idx]!.push(r);
  }
  if (index === undefined) {
    index = this.fields.length;
    this.fieldIndex.set(name, index);
    this.fields.push(field);
  } else {
    this.fields[index] = field;
  }
}
export function regroupField(
  this: PivotCache,
  name: string,
  column: (string | null)[],
  items: string[],
): void {
  const index = this.fieldIndex.get(name);
  if (index === undefined) return;
  const field = this.fields[index]!;
  field.column = column;
  field.keepRaw = true;
  field.items = items.slice();
  field.itemIndex = new Map(items.map((item, i) => [item, i]));
  field.buckets = items.map(() => []);
  for (let r = 0; r < this.rows.length; r++) {
    const text = column[r];
    if (text == null) continue;
    const idx = field.itemIndex.get(text);
    if (idx !== undefined) field.buckets[idx]!.push(r);
  }
}
