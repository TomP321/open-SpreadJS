import {
  type TableSheet,
  isDefaultRowActionOptions,
} from '../tablesheet/index.ts';
import type { View } from '../data/index.ts';
import { TableTheme, TableThemes } from '../features/tables.ts';
import { object, type JsonRecord } from '../serialization.ts';
import type { Workbook } from '../workbook.ts';
import { restoreTableFilters } from './restore-table-filters.ts';
import type { ImportedViewExtras } from './restore-view-types.ts';
import { workbookState } from './state.ts';

export function restoreTableSheet(
  this: Workbook,
  sheet: TableSheet,
  settings: JsonRecord,
  importedViewSorts: WeakMap<View, unknown[]>,
  importedViewExtras: WeakMap<View, ImportedViewExtras>,
): void {
  const state = workbookState(this);
  const addition = object(settings.addition);
  if (settings.theme === 'Office2007') settings.theme = 'Office'; // our registry registers the default under Office
  const grouping = object(addition.grouping);
  if (grouping.outlinePosition !== undefined)
    sheet.groupOutlinePosition(Number(grouping.outlinePosition));
  // Row-action descriptors preserve unknown plugin fields and dynamically supplied callbacks.
  if (
    Array.isArray(addition.rowActionOptions) &&
    !isDefaultRowActionOptions(addition.rowActionOptions)
  )
    sheet.rowActionOptions(
      (addition.rowActionOptions as Record<string, unknown>[]).map(
        (action) => ({
          ...action,
          // Only the callback's presence is checked when restoring the descriptor.
          iconSelector:
            typeof action.iconSelector === 'function'
              ? (action.iconSelector as NonNullable<
                  Parameters<TableSheet['rowActionOptions']>[0]
                >[number]['iconSelector'])
              : () => true,
        }),
      ),
    );
  if (addition.currentTheme) {
    // Theme loading accepts the raw serialized style record.
    const restored = new TableTheme(
      addition.currentTheme as Record<string, unknown>,
    );
    // Built-in themes are registered dynamically on TableThemes; light2 is a TableTheme.
    if (
      JSON.stringify(restored.toJSON()) !==
      JSON.stringify((TableThemes.light2 as TableTheme).toJSON())
    )
      sheet.applyTableTheme(restored);
  }
  const binding = object(addition.dataView);
  const view =
    state.dataManagerInstance.tables[String(binding.tableName)]?.views[
      String(binding.name)
    ];
  if (view) sheet.setDataView(view);
  if (addition.freeHeader)
    sheet.applyFreeHeaderArea(object(addition.freeHeader));
  const extras = view ? importedViewExtras.get(view) : undefined;
  if (view && extras?.pinnedColumns?.length) {
    for (const raw of extras.pinnedColumns) {
      const column = view._columnInfos[Number(raw)];
      if (column) view._pinnedColumns.add(column);
    }
  }
  if (view && extras?.pinnedRows?.length) {
    const rows = view._rows ?? [];
    for (const raw of extras.pinnedRows) {
      const row = rows[Number(raw)];
      if (row) view._pinnedRows.add(row);
    }
  }
  const groups =
    Array.isArray(addition.groups) && addition.groups.length
      ? addition.groups
      : extras?.groups;
  // The group array is stored using the same descriptors consumed by groupBy.
  if (groups?.length)
    sheet.groupBy(groups as Parameters<TableSheet['groupBy']>[0]);
  let importedSorts: unknown[] | undefined;
  if (Array.isArray(addition.sorts) && addition.sorts.length)
    importedSorts = addition.sorts;
  else if (view && importedViewSorts.get(view)?.length)
    importedSorts = importedViewSorts.get(view);
  const rowFilterJson = object(settings.rowFilter ?? addition.rowFilter);
  let sorts = importedSorts;
  if (!sorts?.length) {
    // Trial serializes sorts in rowFilter.sortMap/multiSortOrder (probe item2f).
    const sortMap = object(object(rowFilterJson.sortMap)['-1']);
    const order =
      Array.isArray(rowFilterJson.multiSortOrder) &&
      rowFilterJson.multiSortOrder.length
        ? rowFilterJson.multiSortOrder
        : Object.keys(sortMap).map(Number);
    // The no-index view accessor returns all columns.
    const columns = (view?.getColumn() ?? []) as Record<string, unknown>[];
    sorts = order.flatMap((index) => {
      const entry = object(sortMap[String(index)]);
      if (!entry || entry.index === undefined) return [];
      const column = columns[Number(entry.index) - sheet._groupColumnCount()];
      const field = column?.value ?? column?.name;
      return typeof field === 'string'
        ? [{ field, ascending: entry.ascending !== false }]
        : [];
    });
  }
  const filtersRestored = restoreTableFilters(
    sheet,
    settings,
    addition,
    view,
    extras,
  );
  if (sorts?.length) {
    // Stored sort descriptors and the derived sort-map entries share the sort API shape.
    const sortArg = sorts as NonNullable<Parameters<TableSheet['sort']>[0]>;
    if (view?.hasHierarchy() && filtersRestored)
      sheet._restoreSortSpec(sortArg);
    else sheet.sort(sortArg);
  }
}
