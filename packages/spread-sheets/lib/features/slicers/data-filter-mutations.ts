import type { ISlicerConditional } from './types.ts';
import type { ColumnFilter } from './data-filter-types.ts';
import type { GeneralSlicerData } from './general-data.ts';
import type { GeneralDataState } from './data-model-state.ts';

export function generalSlicerDataDoFilter(
  receiver: GeneralSlicerData,
  columnName: string,
  conditional: ISlicerConditional,
  isPreview = false,
): void {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as GeneralDataState;
  const index = state.getColumnIndex(columnName);
  if (index < 0) return;
  const filter: ColumnFilter = {
    exclusiveRowIndexes: conditional?.exclusiveRowIndexes
      ? [...conditional.exclusiveRowIndexes]
      : undefined,
    ranges: conditional?.ranges
      ? conditional.ranges.map((r) => ({ ...r }))
      : undefined,
    isPreview: !!isPreview,
  };
  state.filters.set(columnName, filter);
  // Trial: a ranges condition builds a distinct-value reference table for the
  // column, remembered by index (later column removals do NOT re-key it).
  state.rangeTables[index] = filter.ranges?.length
    ? { colIndex: index }
    : undefined;
  state.notifyFiltered(isPreview);
}

export function generalSlicerDataDoUnfilter(
  receiver: GeneralSlicerData,
  columnName: string,
): void {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as GeneralDataState;
  const index = state.getColumnIndex(columnName);
  if (index >= 0) state.rangeTables[index] = undefined; // trial: also drops the reference table
  state.filters.delete(columnName);
  state.notifyFiltered(false);
}

export function generalSlicerDataClearPreview(
  receiver: GeneralSlicerData,
): void {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as GeneralDataState;
  for (const [name, filter] of [...state.filters])
    if (filter.isPreview) state.filters.delete(name);
  state.notifyFiltered(false);
}
