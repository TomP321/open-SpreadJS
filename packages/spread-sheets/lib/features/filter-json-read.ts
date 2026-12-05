import { Range } from '../primitives.ts';
import { Condition } from './conditions.ts';
import { rowFilterState, type RowFilterJSON } from './row-filter-state.ts';
import type { RowFilterBase } from './filters.ts';

export function filterJsonRead(
  receiver: RowFilterBase,
  settings: object,
): void {
  const state = rowFilterState(receiver);
  // The public restore accepts object; preserve its raw fields and existing defaults.
  const json = settings as RowFilterJSON;
  if (json.range) {
    const r = json.range;
    state.range = new Range(r.row, r.col, r.rowCount, r.colCount);
    state.extendedRange = new Range(r.row, r.col, r.rowCount, r.colCount);
  }
  state.items.clear();
  for (const entry of json.filterItemMap ?? [])
    state.items.set(
      Number(entry.index),
      (entry.conditions ?? []).map((condition) =>
        Condition.fromJSON(condition),
      ),
    );
  state.filtered = new Set(json.filteredOutRows ?? []);
  state.suppressFilteredOut = true;
  state.filteredColumns = new Set(json.filteredColumns ?? []);
  const buttons = json.filterButtonVisibleInfo;
  state.buttons.clear();
  for (const [key, value] of Object.entries(buttons ?? {}))
    state.buttons.set(state.buttonKey(Number(key)), value);
  const sort = json.sortInfo;
  state.sort = sort
    ? { index: sort.index, ascending: sort.ascending, compareFunction: null }
    : null;
  state.dialogVisible = json.dialogVisibleInfo ?? {};
  state.showFilterButton = json.showFilterButton !== false;
}
