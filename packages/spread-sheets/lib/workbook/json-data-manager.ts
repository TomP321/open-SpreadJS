import { TableSheet, tableViewStyleRules } from '../tablesheet/index.ts';
import { clone } from '../primitives.ts';
import type { JsonRecord } from '../serialization.ts';
import type { Workbook } from '../workbook.ts';
import { workbookState } from './state.ts';

export function serializeDataManager(
  this: Workbook,
  result: JsonRecord,
  tableSheetCount: number,
): void {
  const state = workbookState(this);
  if (tableSheetCount || Object.keys(state.dataManagerInstance.tables).length) {
    result.dataManager = {
      tables: Object.values(state.dataManagerInstance.tables).map((table) => ({
        name: table.name,
        primaryKey: table.primaryKey ?? '',
        columns: Object.fromEntries(
          Object.entries(table.columns ?? {}).map(([key, column]) => [
            key,
            { ...column, isPrimaryKey: column.isPrimaryKey ?? false },
          ]),
        ),
        dataSourceOption: { batch: false, ...clone(table.options) },
        views: Object.values(table.views).map((view) => {
          const boundSheet = this.sheets.find(
            (sheet): sheet is TableSheet =>
              sheet instanceof TableSheet && sheet.getDataView() === view,
          );
          const sortInfo = boundSheet?.sort();
          const groups = boundSheet?.groupBy();
          const filterInfo = boundSheet?.filter().flatMap((filter) => {
            const values = filter.values ?? [];
            return values.length
              ? values.map((value) => ({
                  field: filter.field,
                  value: value.value,
                }))
              : // Trial serializes a condition-only filter as {field} in view filterInfo
                // (probe .probe/api-sweep-item2g.json `conditionFilter`).
                [{ field: filter.field }];
          });
          // Trial shape (probe .probe/api-sweep-item2d.json): columns in natural order,
          // columnIndexMap maps display position -> natural index, pinned* hold natural
          // indexes, groupInfo carries the sheet grouping, options carries the four
          // default style rules.
          const natural = view._columnInfos;
          // With no index the overload returns the entire column array.
          const display = view.getColumn() as Record<string, unknown>[];
          // Trial serializes columnIndexMap only when the display order differs from the
          // natural order (probe .probe/api-sweep-item2i.json: an identity map makes the
          // trial drop the column filter on a grouped sheet).
          const orderMap = display.map((column) => natural.indexOf(column));
          const columnIndexMap = orderMap.every(
            (index, position) => index === position,
          )
            ? []
            : orderMap;
          const pinnedRowIndexes = [...view._pinnedRows]
            .map((row) => table.indexOf(row))
            .filter((index) => index >= 0);
          const pinnedColumnIndexes = [...view._pinnedColumns]
            .map((column) => natural.indexOf(column))
            .filter((index) => index >= 0);
          return {
            name: view.name,
            columns: clone(natural),
            options: { styleRules: tableViewStyleRules() },
            // hierarchyRow exposes an opaque object, but returns the original table row identity.
            indexMap: Array.from({ length: view.visibleLength() }, (_, index) =>
              table.indexOf(
                view.hierarchyRow(index) as Record<string, unknown>,
              ),
            ),
            columnIndexMap,
            pinnedRows: pinnedRowIndexes,
            pinnedColumns: pinnedColumnIndexes,
            disableAuto: false,
            autoSort: true,
            autoFilter: false,
            autoGroup: true,
            detailColumnsVisible: true,
            ...(groups?.length ? { groupInfo: clone(groups) } : {}),
            ...(sortInfo?.length ? { sortInfo: clone(sortInfo) } : {}),
            ...(filterInfo?.length ? { filterInfo } : {}),
          };
        }),
      })),
      relationships: [],
    };
  }
}
