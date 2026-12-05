import { Range } from '../primitives.ts';
import { Filter } from './filter-enums.ts';
import { Events } from '../events.ts';
import { rowFilterState } from './row-filter-state.ts';
import type { RowFilterBase } from './filters.ts';

export function filterApply(receiver: RowFilterBase, col?: number): void {
  const state = rowFilterState(receiver);
  const sheet = state.sheet;
  if (!sheet || !state.range) return;
  const columns = col === undefined ? [...state.items.keys()] : [col];
  columns.forEach((c) => state.filteredColumns.add(c));
  const activeColumns = [...state.filteredColumns];
  state.suppressFilteredOut = false;
  for (
    let row = state.range.row;
    row < state.range.row + state.range.rowCount;
    row++
  ) {
    let keep = true;
    for (const c of activeColumns) {
      const conditions = state.items.get(c);
      if (!conditions?.length) continue;
      // Dynamic average/top-10 filter conditions without their own ranges evaluate
      // against the filtered column (the trial's menu-authored conditions carry the
      // filter range instead and keep it).
      for (const condition of conditions)
        if (!condition.ranges?.().length)
          condition._setFilterColumnRange?.(
            new Range(
              state.range.row,
              state.range.col + c,
              state.range.rowCount,
              1,
            ),
          );
      const actual = sheet.getValue(row, state.range.col + c);
      if (
        !conditions.some((condition) =>
          condition.evaluate(sheet, row, state.range!.col + c, actual),
        )
      ) {
        keep = false;
        break;
      }
    }
    if (keep) {
      state.filtered.delete(row);
    } else {
      state.filtered.add(row);
    }
  }
  const filteringArgs = state.eventArgs(
    col === undefined ? columns : [col],
    Filter.FilterActionType.filter,
  );
  sheet._emit(
    state.tableName ? Events.TableFiltering : Events.RangeFiltering,
    filteringArgs,
  );
  // TASK 105 (trial probe): `filter()` runs the overridable `onFilter` hook with
  // the filtered-out rows; the standard hook applies row visibility, and a user
  // subclass that replaces `onFilter` stops the hiding just like in the trial.
  state.onFilter(filteringArgs);
  // TASK 139 (batteries `g1.filter_api`/probe `textCondition equalsTo 'odd'`: topCellIndex 5 /
  // 1 after hiding rows 0..4 / 0,2,4): the trial scrolls the viewport to the first visible row
  // when the filter hides the row the viewport was anchored on.
  if (state.range) {
    const layout = sheet.rows;
    let top = Number(sheet.settings.topCellIndex ?? 0);
    const startTop = top;
    while (top < layout.count && !layout.isVisible(top)) top++;
    if (top !== startTop) sheet.settings.topCellIndex = top;
  }
  sheet._emit(
    state.tableName ? Events.TableFiltered : Events.RangeFiltered,
    filteringArgs,
  );
}
