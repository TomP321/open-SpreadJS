import { clone } from '../primitives.ts';
import { type SheetState } from './sheet-state.ts';

export function _serializeSortFilter(
  this: SheetState,
): Record<string, unknown> {
  // The no-index lookup returns the column array.
  const columns = this.view?.getColumn() as
    Record<string, unknown>[] | undefined;
  const entries = this.sorts.flatMap((sort) => {
    const index = (columns ?? []).findIndex(
      (column) => (column.value ?? column.name) === sort.field,
    );
    return index < 0
      ? []
      : [
          {
            index: index + this.groupColumns().length,
            ascending: sort.ascending !== false,
          },
        ];
  });
  const map = Object.fromEntries(entries.map((entry) => [entry.index, entry]));
  const filterItems: {
    index: number;
    conditions: Record<string, unknown>[];
    paths?: unknown;
  }[] = this.filters.flatMap(
    (
      filter,
    ): {
      index: number;
      conditions: Record<string, unknown>[];
      paths?: unknown;
    }[] => {
      const index = (columns ?? []).findIndex(
        (column) => (column.value ?? column.name) === filter.field,
      );
      if (index < 0) return [];
      if (filter.values?.length)
        return [
          {
            index: index + this.groupColumns().length,
            conditions: filter.values.map((item) => ({
              text: String(item.value ?? ''),
              value: item.value,
              type: item.type ?? 'value',
              isCondition: false,
            })),
          },
        ];
      // Condition-only entries pass the condition object through, like the trial
      // (probe .probe/api-sweep-item2g.json `conditionFilter.filterItemMap`). Compiled
      // conditions serialize via their toJSON; plain descriptors are copied verbatim.
      if (filter.condition) {
        // Compiled conditions optionally expose a serializer; plain descriptors have no method.
        const condition = filter.condition as { toJSON?: () => unknown };
        // Both serializer and plain-condition clone yield the condition record stored in SSJSON.
        const serialized =
          typeof condition.toJSON === 'function'
            ? (condition.toJSON() as Record<string, unknown>)
            : (clone(filter.condition) as Record<string, unknown>);
        return [
          {
            index: index + this.groupColumns().length,
            conditions: [{ ...serialized, isCondition: false }],
            ...(filter.paths ? { paths: clone(filter.paths) } : {}),
          },
        ];
      }
      if (filter.paths)
        return [
          {
            index: index + this.groupColumns().length,
            conditions: [],
            paths: clone(filter.paths),
          },
        ];
      return [];
    },
  );
  // Trial: the rowFilter blob is serialized on every TableSheet tab, and lastGroupCount
  // counts group rows = groupBy fields + their summaryFields entries (probe item2e/item2f:
  // 1 group -> 1, +1 summary -> 2, two groups -> 2, none -> 0).
  const groups = this.groupBy();
  // Open group descriptors carry an optional summaryFields array.
  const lastGroupCount =
    groups.length +
    groups.reduce(
      (sum, group) =>
        sum + ((group.summaryFields as unknown[] | undefined)?.length ?? 0),
      0,
    );
  return {
    range: { row: -1, col: 0, rowCount: -1, colCount: this.getColumnCount() },
    typeName: 'HideRowFilter',
    dialogVisibleInfo: { sortByColor: false, filterByColor: false },
    ...(filterItems.length
      ? {
          filterItemMap: filterItems,
          filteredColumns: filterItems.map(
            (item: { index: number }) => item.index,
          ),
        }
      : {}),
    filterButtonVisibleInfo: Object.fromEntries(
      Array.from({ length: this.getColumnCount() }, (_, index) => [
        index,
        true,
      ]),
    ),
    showFilterButton: true,
    filteredOutRows: [],
    sortMap: entries.length ? { '-1': map, '-2': { ...map } } : {},
    relatedColFilters: {},
    lastGroup: false,
    lastGroupCount,
    multiSortOrder: entries.map((entry) => entry.index),
  };
}
