import type { PivotFieldModel } from './engine.ts';
import { sortItems } from './engine.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotVisibleItemsMethods = {
  // ------------------------------------------------------ grid construction

  /** Visible items of one axis field, optionally limited to a parent path. */
  visibleItems(
    model: PivotFieldModel,
    under: readonly (readonly [string, string])[] = [],
  ): string[] {
    const cacheIndex = this.cache.fieldIndex.get(model.sourceName);
    if (cacheIndex === undefined) return [];
    let items = this.cache.fields[cacheIndex]!.items.slice();
    const allowed = this.filteredItemSet(model);
    items = items.filter((item) => allowed.has(item));
    if (under.length) {
      const parents = new Set(this.rowsFor(under));
      items = items.filter((item) =>
        this.rowsFor([...under, [model.sourceName, item]]).some((row) =>
          parents.has(row),
        ),
      );
    }
    if (model.isGroup) {
      // Group fields keep calendar buckets without data hidden (like the trial).
      items = items.filter(
        (item) => this.rowsFor([...under, [model.sourceName, item]]).length > 0,
      );
    } else if (this._slicerRowFilter() !== undefined) {
      // Slicer selections remove axis items that have no data rows left (Excel semantics).
      items = items.filter(
        (item) => this.rowsFor([...under, [model.sourceName, item]]).length > 0,
      );
    }
    if (model.itemOrder && !model.sortInfo) {
      const order = new Map(model.itemOrder.map((item, i) => [item, i]));
      return items
        .filter((item) => order.has(item))
        .sort((a, b) => order.get(a)! - order.get(b)!);
    }
    if (model.isGroup && !model.sortInfo) {
      // Group fields keep their calendar/bucket order (trial).
      const cacheIdx = this.cache.fieldIndex.get(model.sourceName);
      const natural =
        cacheIdx === undefined ? [] : this.cache.fields[cacheIdx]!.items;
      const position = new Map(natural.map((item, i) => [item, i]));
      return items.sort((a, b) => position.get(a)! - position.get(b)!);
    }
    return sortItems(this.cache, model, items);
  },
} satisfies ThisType<PivotTableState>;
