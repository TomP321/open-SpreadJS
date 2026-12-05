import type { PivotFieldModel } from './engine.ts';
import { labelFilterAllows, valueFilterItems } from './engine.ts';
import { PivotTableFieldType, SubtotalType } from './types.ts';
import { aggregateRows } from './pivot-table-aggregate-utils.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotFilteredItemsMethods = {
  /** Items of an axis field that survive its label and value filters. */
  filteredItemSet(model: PivotFieldModel): Set<string> {
    const cacheIndex = this.cache.fieldIndex.get(model.sourceName);
    let items =
      cacheIndex === undefined
        ? []
        : this.cache.fields[cacheIndex]!.items.slice();
    if (model.slicerItems)
      items = items.filter((item) => model.slicerItems!.has(item));
    if (model.labelFilter)
      items = items.filter((item) =>
        labelFilterAllows(model.labelFilter, item),
      );
    if (model.valueFilter) {
      const valueField =
        this.fieldFor(model.valueFilter.conditionByName) ??
        this.areaFields(PivotTableFieldType.valueField)[0];
      const subtotal = valueField?.subtotal ?? SubtotalType.sum;
      const sourceName = valueField?.sourceName;
      items = valueFilterItems(model.valueFilter, items, (item) => {
        if (!sourceName) return null;
        const rows = this.rowsFor([[model.sourceName, item]]);
        return aggregateRows(this.cache, rows, sourceName, subtotal);
      });
    }
    return new Set(items);
  },
} satisfies ThisType<PivotTableState>;
