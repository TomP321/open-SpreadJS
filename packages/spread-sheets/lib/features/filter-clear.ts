import { Filter } from './filter-enums.ts';
import { Events } from '../events.ts';
import { rowFilterState } from './row-filter-state.ts';
import type { RowFilterBase } from './filters.ts';

export function filterClear(receiver: RowFilterBase, col?: number): void {
  const state = rowFilterState(receiver);
  const sheet = state.sheet;
  if (!sheet) return;
  const columns = col === undefined ? [...state.filteredColumns] : [col];
  const info = state.eventArgs(columns, Filter.FilterActionType.unfilter);
  sheet._emit(
    state.tableName ? Events.TableFilterClearing : Events.RangeFilterClearing,
    info,
  );
  for (const c of columns) state.filteredColumns.delete(c);
  if (col === undefined) state.filtered.clear();
  else if (state.range)
    for (
      let row = state.range.row;
      row < state.range.row + state.range.rowCount;
      row++
    )
      state.filtered.delete(row);
  // The standard `onFilter` hook (TASK 105, trial probe) receives the POST-unfilter
  // args (empty filtered-out list for the released rows) and restores visibility; a
  // subclass that replaces `onFilter` opts out of the visibility handling, like the trial.
  state.onFilter(state.eventArgs(columns, Filter.FilterActionType.unfilter));
  // TASK 139 (battery `g1.filter_remove_api`, official `topCellIndex 5 -> 0`): releasing the
  // filter brings the filter range back into view — the viewport anchor moves up to its start.
  if (state.range) {
    const top = Number(sheet.settings.topCellIndex ?? 0);
    if (top > state.range.row) sheet.settings.topCellIndex = state.range.row;
  }
  sheet._emit(
    state.tableName ? Events.TableFilterCleared : Events.RangeFilterCleared,
    info,
  );
}
