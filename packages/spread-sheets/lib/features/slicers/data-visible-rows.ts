import { cellValue, cellText, inRange } from './data-cell-values.ts';
import type { ColumnFilter } from './data-filter-types.ts';
import type { GeneralSlicerData } from './general-data.ts';
import type { GeneralDataState } from './data-model-state.ts';

export function generalSlicerDataKeepColumnRows(
  receiver: GeneralSlicerData,
  columnName: string,
  filter: ColumnFilter | undefined,
): Set<number> {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as GeneralDataState;
  const index = state.getColumnIndex(columnName);
  const kept = new Set<number>();
  if (index < 0) return kept;
  state.data.forEach((row, r) => {
    const value = cellValue(row[index]);
    const text = cellText(row[index]);
    const exclusiveIndex = state.exclusive(columnName).indexOf(text);
    let ok = true;
    if (filter?.exclusiveRowIndexes)
      ok = filter.exclusiveRowIndexes.includes(exclusiveIndex);
    if (ok && filter?.ranges?.length)
      ok = filter.ranges.some((range) => inRange(value, range));
    if (ok) kept.add(r);
  });
  return kept;
}

export function generalSlicerDataVisibleRows(
  receiver: GeneralSlicerData,
): Set<number> {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as GeneralDataState;
  let visible: Set<number> | null = null;
  for (const name of state.columnNames) {
    const filter = state.filters.get(name);
    if (!filter) continue;
    const kept = state.keepColumnRows(name, filter);
    if (visible === null) visible = kept;
    else {
      const previous: Set<number> = visible;
      visible = new Set([...previous].filter((r: number) => kept.has(r)));
    }
  }
  if (visible === null) visible = new Set(state.data.map((_, r) => r));
  return visible;
}

export function generalSlicerDataRowsKeptExcept(
  receiver: GeneralSlicerData,
  columnName: string,
): Set<number> {
  // Internal view of the same receiver; retains private/protected state and prototype dispatch.
  const state = receiver as unknown as GeneralDataState;
  let visible: Set<number> | null = null;
  for (const name of state.columnNames) {
    if (name === columnName) continue;
    const filter = state.filters.get(name);
    if (!filter) continue;
    const kept = state.keepColumnRows(name, filter);
    if (visible === null) visible = kept;
    else {
      const previous: Set<number> = visible;
      visible = new Set([...previous].filter((r: number) => kept.has(r)));
    }
  }
  return visible ?? new Set(state.data.map((_, r) => r));
}
