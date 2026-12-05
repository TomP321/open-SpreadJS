import type { ISlicerDataItem, SlicerCell } from './types.ts';
import type { GeneralSlicerData } from './general-data.ts';
import type { GeneralDataState } from './data-model-state.ts';

export function generalSlicerDataOnColumnNameChanged(
  receiver: GeneralSlicerData,
  oldName: string,
  newName: string,
): void {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as GeneralDataState;
  const index = state.columnNames.indexOf(oldName);
  if (index < 0) return;
  state.columnNames[index] = newName;
  const filter = state.filters.get(oldName);
  if (filter) {
    state.filters.delete(oldName);
    state.filters.set(newName, filter);
  }
  for (const listener of state.listeners.slice())
    listener.onColumnNameChanged?.(oldName, newName);
}

export function generalSlicerDataOnColumnsRemoved(
  receiver: GeneralSlicerData,
  colIndex: number,
  colCount: number,
): void {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as GeneralDataState;
  const removed = state.columnNames.slice(colIndex, colIndex + colCount);
  state.columnNames.splice(colIndex, colCount);
  for (const row of state.data) row.splice(colIndex, colCount);
  // Trial: reference tables shift with the column array, so a table left of
  // the removal keeps its (now stale) recorded colIndex and walks from 0.
  state.rangeTables.splice(colIndex, colCount);
  for (const name of removed) {
    state.filters.delete(name);
    for (const listener of state.listeners.slice())
      listener.onColumnRemoved?.(name);
  }
}

export function generalSlicerDataOnDataChanged(
  receiver: GeneralSlicerData,
  changedDataItems: ISlicerDataItem | ISlicerDataItem[],
): void {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as GeneralDataState;
  const isArray = Array.isArray(changedDataItems);
  const items = isArray ? changedDataItems : null;
  // Trial (probe 2026-11-14): only the ARRAY form writes into the matrix; a
  // single object fires the event without touching the data. Either way the
  // listeners get exactly one onDataChanged call and no onFiltered re-notify.
  if (items) {
    for (const item of items) {
      const index = state.getColumnIndex(item.columnName);
      const row = state.data[item.row ?? item.rowIndex];
      if (index < 0 || !row) continue;
      // Public change events carry unknown data; the raw matrix stores it without normalization.
      row[index] = item.data as SlicerCell;
    }
  }
  const payload = isArray ? changedDataItems : [changedDataItems];
  for (const listener of state.listeners.slice())
    listener.onDataChanged?.(payload);
}
