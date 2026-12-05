import { type JsonRecord } from '../serialization.ts';
import { rowFilterState } from './row-filter-state.ts';
import type { RowFilterBase } from './filters.ts';

export function filterJsonWrite(receiver: RowFilterBase): JsonRecord {
  const state = rowFilterState(receiver);
  const result: JsonRecord = state.range
    ? {
        range: {
          row: state.range.row,
          col: state.range.col,
          rowCount: state.range.rowCount,
          colCount: state.range.colCount,
        },
        typeName: state.typeName,
        dialogVisibleInfo: { ...state.dialogVisible },
      }
    : {
        typeName: state.typeName,
        dialogVisibleInfo: { ...state.dialogVisible },
      };
  if (state.items.size)
    result.filterItemMap = [...state.items].map(([index, conditions]) => ({
      index,
      conditions: conditions.map((condition) => condition.toJSON()),
    }));
  if (state.filteredColumns.size)
    result.filteredColumns = [...state.filteredColumns];
  if (state.sort) result.sortInfo = { ...state.sort };
  if (state.buttons.size)
    result.filterButtonVisibleInfo = Object.fromEntries(
      [...state.buttons].map(([key, value]) => [
        state.buttonColumn(key),
        value,
      ]),
    );
  result.showFilterButton = state.showFilterButton;
  result.filteredOutRows = state.suppressFilteredOut ? [] : [...state.filtered];
  if (state.tableName) result.tableName = state.tableName;
  return result;
}
