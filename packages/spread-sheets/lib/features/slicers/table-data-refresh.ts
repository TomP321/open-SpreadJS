import { buildNames, buildMatrix } from './table-data-matrix.ts';
import type { TableSlicerData } from './table-data.ts';
import type { TableDataState } from './table-data-model-state.ts';

export function tableSlicerDataRefresh(receiver: TableSlicerData): void {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as TableDataState;
  state.data = buildMatrix(state.tableRef);
  state.columnNames = buildNames(state.tableRef);
  state.onFiltered();
}

export function tableSlicerDataOnCellChanged(
  receiver: TableSlicerData,
  row: number,
  col: number,
): void {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as TableDataState;
  const data = state.tableRef.dataRange();
  if (!data.contains(row, col)) return;
  state.refresh();
}
