import { cellValue } from './data-cell-values.ts';
import type { RangeTable } from './data-filter-types.ts';
import type { GeneralSlicerData } from './general-data.ts';
import type { GeneralDataState } from './data-model-state.ts';

export function generalSlicerDataOnRowsAdded(
  receiver: GeneralSlicerData,
  rowIndex: number,
  rowCount: number,
): void {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as GeneralDataState;
  // The walk starts reflect the pre-insert table state (trial probe 2026-11-14).
  const starts = state.rangeTables.map((table) =>
    table ? state.rangeTableStart(table) : null,
  );
  for (let i = 0; i < rowCount; i++)
    state.data.splice(
      rowIndex + i,
      0,
      state.columnNames.map(() => null),
    );
  // Trial: the inserted rows stay, but the range-cache rebuild walk throws a
  // TypeError before onRowsChanged fires (probe 2026-11-14: message carries
  // the first read index — the column's distinct-value count, or 0 when the
  // column position is stale / contains null cells after the filter was made).
  state.walkRangeTables(starts);
  for (const listener of state.listeners.slice())
    listener.onRowsChanged?.(rowIndex, rowCount, true);
}

export function generalSlicerDataWalkRangeTables(
  receiver: GeneralSlicerData,
  starts: (number | null)[],
): void {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as GeneralDataState;
  const missing = state.staleRangeTable;
  for (const start of starts) {
    if (start === null) continue;
    for (let i = start; i >= 0; i--) void missing![i];
  }
}

export function generalSlicerDataRangeTableStart(
  receiver: GeneralSlicerData,
  table: RangeTable,
): number {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as GeneralDataState;
  const seen = new Set<unknown>();
  for (const row of state.data) {
    const cell = row[table.colIndex];
    if (cell == null) return 0;
    seen.add(cellValue(cell));
  }
  return seen.size;
}

export function generalSlicerDataOnRowsRemoved(
  receiver: GeneralSlicerData,
  rowIndex: number,
  rowCount: number,
): void {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as GeneralDataState;
  state.data.splice(rowIndex, rowCount);
  for (const listener of state.listeners.slice())
    listener.onRowsChanged?.(rowIndex, rowCount, false);
}
