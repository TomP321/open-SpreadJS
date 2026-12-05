import { Range } from '../primitives.ts';
import { type JsonRecord } from '../serialization.ts';
import type { RowFilterBase } from './filters.ts';
import { rowFilterState } from './row-filter-state.ts';

export function filterEventArgs(
  receiver: RowFilterBase,
  columns: number[],
  action: number,
): JsonRecord {
  const state = rowFilterState(receiver);
  return {
    action,
    ...(state.tableName ? { tableName: state.tableName } : {}),
    sheet: state.sheet,
    range: state.range
      ? new Range(
          state.range.row,
          state.range.col,
          state.range.rowCount,
          state.range.colCount,
        )
      : null,
    filteredRows: [
      ...(state.range
        ? Array.from(
            { length: state.range.rowCount },
            (_, i) => state.range!.row + i,
          )
        : []),
    ].filter((row) => !state.filtered.has(row)),
    filteredOutRows: [...state.filtered],
    columns,
  };
}
