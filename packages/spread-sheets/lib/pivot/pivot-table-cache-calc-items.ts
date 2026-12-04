import type { PivotFieldModel } from './engine.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotCacheCalcItemsMethods = {
  _materialiseCalcItems(model: PivotFieldModel): void {
    const index = this.cache.fieldIndex.get(model.sourceName);
    if (index === undefined) return;
    const field = this.cache.fields[index]!;
    field.calcItems ??= new Set();
    for (const name of model.calcItems?.keys() ?? []) {
      if (field.itemIndex.has(name)) {
        field.calcItems.add(name);
        continue;
      }
      field.calcItems.add(name);
      field.itemIndex.set(name, field.items.length);
      field.items.push(name);
      field.buckets.push([]);
    }
  },
} satisfies ThisType<PivotTableState>;
