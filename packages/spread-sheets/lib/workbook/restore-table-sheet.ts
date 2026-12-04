import { type TableSheet, isDefaultRowActionOptions } from '../tablesheet/index.ts';
import type { View } from '../data/index.ts';
import { TableTheme, TableThemes } from '../features/tables.ts';
import { object, type JsonRecord } from '../serialization.ts';
import type { Workbook } from '../workbook.ts';
import { restoreTableFilters } from './restore-table-filters.ts';
import type { ImportedViewExtras } from './restore-view-types.ts';
import { workbookState } from './state.ts';

export function restoreTableSheet(this: Workbook, sheet: TableSheet, settings: JsonRecord, importedViewSorts: WeakMap<View, unknown[]>, importedViewExtras: WeakMap<View, ImportedViewExtras>): void {
  const state = workbookState(this);
  const addition = object(settings.addition);
  if (settings.theme === 'Office2007') settings.theme = 'Office'; // our registry registers the default under Office
  const grouping = object(addition.grouping);
  if (grouping.outlinePosition !== undefined) sheet.groupOutlinePosition(Number(grouping.outlinePosition));
  if (Array.isArray(addition.rowActionOptions) && !isDefaultRowActionOptions(addition.rowActionOptions))
    sheet.rowActionOptions((addition.rowActionOptions as Record<string, unknown>[]).map(action => ({ ...action,
      iconSelector: typeof action.iconSelector === 'function' ? action.iconSelector as never : () => true })));
  if (addition.currentTheme) {
    const restored = new TableTheme(addition.currentTheme as Record<string, unknown>);
    if (JSON.stringify(restored.toJSON()) !== JSON.stringify((TableThemes.light2 as TableTheme).toJSON())) sheet.applyTableTheme(restored);
  }
  const binding = object(addition.dataView);
  const view = state.dataManagerInstance.tables[String(binding.tableName)]?.views[String(binding.name)];
  if (view) sheet.setDataView(view);
  if (addition.freeHeader) sheet.applyFreeHeaderArea(object(addition.freeHeader));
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
  const groups = Array.isArray(addition.groups) && addition.groups.length ? addition.groups : extras?.groups;
  if (groups?.length) sheet.groupBy(groups as Parameters<TableSheet['groupBy']>[0]);
  const importedSorts = Array.isArray(addition.sorts) && addition.sorts.length ? addition.sorts
    : view && importedViewSorts.get(view)?.length ? importedViewSorts.get(view) : undefined;
  const rowFilterJson = object(settings.rowFilter ?? addition.rowFilter);
  const sorts = importedSorts?.length ? importedSorts : (() => {
    // Trial serializes sorts in rowFilter.sortMap/multiSortOrder (probe item2f).
    const sortMap = object(object(rowFilterJson.sortMap)['-1']);
    const order = Array.isArray(rowFilterJson.multiSortOrder) && rowFilterJson.multiSortOrder.length
      ? rowFilterJson.multiSortOrder : Object.keys(sortMap).map(Number);
    const columns = (view?.getColumn() ?? []) as Record<string, unknown>[];
    return order.flatMap(index => {
      const entry = object(sortMap[String(index)]);
      if (!entry || entry.index === undefined) return [];
      const column = columns[Number(entry.index) - sheet._groupColumnCount()];
      const field = column?.value ?? column?.name;
      return typeof field === 'string' ? [{ field, ascending: entry.ascending !== false }] : [];
    });
  })();
  const filtersRestored = restoreTableFilters(sheet, settings, addition, view, extras);
  if (sorts?.length) {
    const sortArg = sorts as NonNullable<Parameters<TableSheet['sort']>[0]>;
    if (view?.hasHierarchy() && filtersRestored) sheet._restoreSortSpec(sortArg);
    else sheet.sort(sortArg);
  }
}
