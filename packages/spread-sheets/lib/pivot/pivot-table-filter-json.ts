import type { PivotFieldModel } from './engine.ts';
import { sortItems } from './engine.ts';
import { PivotTableFieldType } from './types.ts';
import type { PivotTableState } from './pivot-table-state.ts';
export const pivotFilterJsonMethods = {
  /** All items of a field in display order (group fields keep the cache order). */
  allItemsOrdered(model: PivotFieldModel): string[] {
    const index = this.cache.fieldIndex.get(model.sourceName);
    if (index === undefined) return [];
    const items = this.cache.fields[index]!.items.slice();
    if (model.isGroup && !model.sortInfo) return items;
    // The trial's serialized item list is canonical (ascending), not sorted.
    return sortItems(this.cache, { ...model, sortInfo: undefined }, items);
  },
  /** One trial `pivotFilters[]` entry for a field's value/top-10 filter. */
  pivotFilterJson(
    model: PivotFieldModel,
    cacheFields: string[],
  ): Record<string, unknown> | undefined {
    const filter = model.valueFilter;
    if (!filter) return undefined;
    // Filter conditions have several public forms plus an open record; serialization reads their dynamic keys.
    const condition = filter.condition as Record<string, unknown>;
    const conType = Number(condition.conType);
    const dataFields = this.areaFields(PivotTableFieldType.valueField);
    const measure = Math.max(
      0,
      dataFields.findIndex(
        (entry) =>
          entry.displayName === filter.conditionByName ||
          entry.sourceName === filter.conditionByName,
      ),
    );
    const base: Record<string, unknown> = {
      fld: cacheFields.indexOf(model.sourceName),
      id: 2,
      evalOrder: -1,
      iMeasureFld: measure,
      conType,
    };
    if (conType === 3) {
      const top = Number(condition.operator) >= 0;
      base.operator = top ? 0 : 1;
      base.autoFilter = {
        filterItemMap: [
          {
            conditions: [
              {
                conType: 3,
                expected: Number(condition.val),
                type: top ? 1 : 0,
                compareType: Number(condition.type ?? 0),
              },
            ],
          },
        ],
      };
      return base;
    }
    const values: unknown[] = Array.isArray(condition.val)
      ? condition.val
      : [condition.val];
    base.operator = Number(condition.operator);
    base.autoFilter = {
      filterItemMap: [
        {
          conditions: [
            {
              compareType: Number(condition.operator),
              conType,
              item1: { expected: values[0] },
              ...(values.length > 1
                ? { item2: { expected: values[1] } }
                : { item2: {} }),
            },
          ],
        },
      ],
    };
    return base;
  },
} satisfies ThisType<PivotTableState>;
