import type { RowFilterBase } from './filters.ts';
import { rowFilterState } from './row-filter-state.ts';

export function filterButtonVisibility<T extends RowFilterBase>(
  receiver: T,
  col?: number | boolean,
  value?: boolean,
): boolean | T {
  const state = rowFilterState(receiver);
  if (col === undefined) {
    for (let c = 0; c < state.columnCount(); c++)
      if (state.buttons.get(c) !== false) return true;
    return state.columnCount() === 0;
  }
  if (typeof col === 'boolean') {
    for (let c = 0; c < state.columnCount(); c++) state.buttons.set(c, col);
    state.showFilterButton = col;
    return receiver;
  }
  const key = state.buttonKey(col);
  if (value === undefined) return state.buttons.get(key) ?? true;
  if (!state.buttons.size)
    for (let c = 0; c <= key && c < state.columnCount(); c++)
      state.buttons.set(c, true);
  state.buttons.set(key, value);
  return receiver;
}
