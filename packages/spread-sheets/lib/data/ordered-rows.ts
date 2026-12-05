import { groupRows } from './group.ts';
import type { Row } from './types.ts';
import type { ViewState } from './view-state.ts';
import { filterViewRows } from './filter-view-rows.ts';
import { sortHierarchyRows } from './sort-hierarchy-rows.ts';

export function orderedRows(this: ViewState): Row[] {
  const rows = Array.from({ length: this.length() }, (_, i) =>
    this.table!.get(i)!,
  );
  const parents = this.hierarchyParents(rows);
  let visible = filterViewRows.call(this, rows, parents);
  visible = sortHierarchyRows.call(this, rows, parents, visible);
  const ordered = groupRows(visible, this.groups, (row, field) =>
    this.table!.resolveValue(row, field),
  );
  // TASK 97 TS-1: pinned rows keep their natural position on hierarchy views
  // (the trial lists raw pinnedRows in JSON but never moves them, probe
  // .probe/hier-probe3.json case L / richJSONHierarchyImportsOurWorkbook).
  this.cachedRows =
    this.pinnedRows.size && !this.hasHierarchy()
      ? [
          ...ordered.filter((row) => this.pinnedRows.has(row)),
          ...ordered.filter((row) => !this.pinnedRows.has(row)),
        ]
      : ordered;
  this.summaryValues = new WeakMap();
  this.cachedRevision = this.table?.revision ?? -1;
  return this.cachedRows;
}
