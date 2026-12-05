import type { PivotFieldModel } from './engine.ts';
import { sortItems } from './engine.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotItemJsonMethods = {
  /** Trial `fields[].items`: all cache items in display order with flags. */
  serialiseItems(model: PivotFieldModel): unknown[] {
    const cacheIndex = this.cache.fieldIndex.get(model.sourceName);
    if (cacheIndex === undefined) return [];
    const field = this.cache.fields[cacheIndex]!;
    const shown = new Set(this.visibleItems(model));
    // The trial writes `items` in display order but indexes `rowItems` on the
    // canonical ascending list (verified with descending sorts).
    const ordered =
      model.isGroup && !model.sortInfo
        ? this.allItemsOrdered(model)
        : sortItems(
            this.cache,
            model,
            this.cache.fields[cacheIndex]!.items.slice(),
          );
    const out = ordered.map((item) => {
      const entry: Record<string, unknown> = {
        calculatedMember: !!field.calcItems?.has(item),
      };
      if (!model.isGroup && model.labelFilter && !shown.has(item))
        entry.hidden = true;
      if (this.collapsed.get(model.sourceName)?.has(item))
        entry.collapse = true;
      entry.indexValue = field.itemIndex.get(item);
      return entry;
    });
    out.push({ type: 'default' });
    return out;
  },
} satisfies ThisType<PivotTableState>;
