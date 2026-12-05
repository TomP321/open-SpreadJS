import { asRecord } from '../object-access.ts';
import {
  serializeValue,
  deserializeValue,
  type JsonRecord,
} from '../serialization.ts';

import { RowFilterBase, HideRowFilter } from './filters.ts';

/** Returns the row-filter representation persisted in a table's JSON. */
export function filterToJSON(
  filter: RowFilterBase,
  tableName?: string,
): JsonRecord {
  const json = filter.toJSON();
  if (tableName) {
    json.range = { ...asRecord(json.range) };
    json.tableName = tableName;
    const result: JsonRecord = {
      range: json.range,
      typeName: json.typeName,
      dialogVisibleInfo: json.dialogVisibleInfo,
    };
    if (json.filterButtonVisibleInfo)
      result.filterButtonVisibleInfo = json.filterButtonVisibleInfo;
    result.showFilterButton = json.showFilterButton;
    result.filteredOutRows = json.filteredOutRows;
    result.tableName = tableName;
    if (json.filterItemMap) result.filterItemMap = json.filterItemMap;
    if (json.filteredColumns) result.filteredColumns = json.filteredColumns;
    if (json.sortInfo) result.sortInfo = json.sortInfo;
    return result;
  }
  return asRecord(serializeValue(json));
}

/** Builds a filter from persisted JSON (table or sheet level). */
export function filterFromJSON(json: unknown, table = false): HideRowFilter {
  const filter = new HideRowFilter();
  filter.fromJSON(asRecord(deserializeValue(json)));
  void table;
  return filter;
}
