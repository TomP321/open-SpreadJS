import { serializeValue, deserializeValue, type JsonRecord } from '../serialization.ts';

import { RowFilterBase, HideRowFilter } from './filters.ts';

/** Returns the row-filter representation persisted in a table's JSON. */
export function filterToJSON(filter: RowFilterBase, tableName?: string): JsonRecord {
  const json = filter.toJSON();
  if (tableName) {
    json.range = { ...(json.range as JsonRecord) };
    json.tableName = tableName;
    const result: JsonRecord = {
      range: json.range,
      typeName: json.typeName,
      dialogVisibleInfo: json.dialogVisibleInfo,
    };
    if (json.filterButtonVisibleInfo) result.filterButtonVisibleInfo = json.filterButtonVisibleInfo;
    result.showFilterButton = json.showFilterButton;
    result.filteredOutRows = json.filteredOutRows;
    result.tableName = tableName;
    if (json.filterItemMap) result.filterItemMap = json.filterItemMap;
    if (json.filteredColumns) result.filteredColumns = json.filteredColumns;
    if (json.sortInfo) result.sortInfo = json.sortInfo;
    return result;
  }
  return serializeValue(json) as JsonRecord;
}

/** Builds a filter from persisted JSON (table or sheet level). */
export function filterFromJSON(json: unknown, table = false): HideRowFilter {
  const filter = new HideRowFilter();
  filter.fromJSON(deserializeValue(json) as object);
  void table;
  return filter;
}
