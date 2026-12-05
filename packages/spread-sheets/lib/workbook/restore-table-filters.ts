import type { TableSheet } from '../tablesheet/index.ts';
import type { View } from '../data/index.ts';
import { Condition } from '../features/conditions.ts';
import { list, object, type JsonRecord } from '../serialization.ts';
import type { ImportedViewExtras } from './restore-view-types.ts';

export function restoreTableFilters(
  sheet: TableSheet,
  settings: JsonRecord,
  addition: JsonRecord,
  view: View | undefined,
  extras: ImportedViewExtras | undefined,
): boolean {
  // TASK 97 TS-1: filters are restored BEFORE the sorts below. On a hierarchy
  // view with an active filter the trial reloads in natural hierarchy order
  // (it keeps the sort spec for read-back/serialization but does not reapply
  // it — probe .probe/hier-probe3.json cases I/J/M).
  let filtersRestored = false;
  if (Array.isArray(addition.filters) && addition.filters.length) {
    // Stored filter descriptors are accepted verbatim by the table-sheet filter API.
    sheet.filter(addition.filters as Parameters<TableSheet['filter']>[0]);
    filtersRestored = true;
  } else if (extras?.filters?.length) {
    const byField = new Map<string, { value: unknown }[]>();
    for (const entry of extras.filters) {
      if (entry.value === undefined) continue; // condition-only filters arrive via filterItemMap
      (
        byField.get(entry.field) ??
        byField.set(entry.field, []).get(entry.field)!
      ).push({ value: entry.value });
    }
    if (byField.size) {
      sheet.filter([...byField].map(([field, values]) => ({ field, values })));
      filtersRestored = true;
    }
  }
  if (!filtersRestored && view) {
    // No-index getColumn returns the whole view column array.
    const columns = view.getColumn() as Record<string, unknown>[];
    const rowFilter = object(settings.rowFilter ?? addition.rowFilter);
    const filters = list(rowFilter.filterItemMap).flatMap(
      (
        item,
      ): {
        field: string;
        values?: { value: unknown; type?: string }[];
        condition?: unknown;
        paths?: unknown[];
      }[] => {
        const entry = object(item);
        const column = columns[Number(entry.index) - sheet._groupColumnCount()];
        const field = column?.value ?? column?.name;
        // Each serialized filter condition is a record; keep raw descriptors for restoration.
        const conditions = list(entry.conditions) as Record<string, unknown>[];
        if (typeof field !== 'string') return [];
        const values = conditions
          .filter(
            (condition) =>
              !condition.isCondition && condition.value !== undefined,
          )
          .map((condition) => ({
            value: condition.value,
            type: String(condition.type ?? 'value'),
          }));
        if (values.length) return [{ field, values }];
        // Condition-only entries carry the condition object itself (probe item2g:
        // trial writes {relation,operator,value1,isCondition:false} into filterItemMap).
        if (conditions.length) {
          const condition = { ...conditions[0] };
          delete condition.isCondition;
          // Compiled conditions (from our filter UI) serialize via Condition.toJSON
          // and reload through Condition.fromJSON; plain descriptors stay as-is.
          if (
            condition.conType !== undefined ||
            condition.item1 !== undefined ||
            condition.item2 !== undefined
          )
            return [{ field, condition: Condition.fromJSON(condition) }];
          return [{ field, condition: condition }];
        }
        const paths: unknown = entry.paths;
        if (Array.isArray(paths) && paths.length) return [{ field, paths }];
        return [];
      },
    );
    // Path descriptors come from SSJSON and are not narrowed by the legacy array check.
    if (filters.length)
      sheet.filter(filters as Parameters<TableSheet['filter']>[0]);
  }
  return filtersRestored;
}
