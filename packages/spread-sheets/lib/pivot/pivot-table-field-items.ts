import { sortItems } from './engine.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotFieldItemsMethods = {
  getItemsByField(fieldName: string, sorted?: boolean): unknown[] {
    const model = this.fieldFor(fieldName);
    // The trial exposes items only for fields placed in an area.
    if (!model || model.area === -1) return undefined as never; // Legacy unplaced-field sentinel despite the public array return type.
    const cacheIndex = this.cache.fieldIndex.get(model.sourceName);
    if (cacheIndex === undefined) return [];
    const items = this.cache.fields[cacheIndex]!.items.slice();
    if (!sorted) return items;
    if (model) {
      return sortItems(this.cache, model, items);
    }
    return items.sort((left, right) => {
      if (left < right) return -1;
      return left > right ? 1 : 0;
    });
  },
} satisfies ThisType<PivotTableState>;
export interface PivotFieldItemsApi {
  getItemsByField(fieldName: string, sorted?: boolean): unknown[];
}
