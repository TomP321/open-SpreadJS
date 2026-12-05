import { matchesFilter } from './filter.ts';
import type { Row } from './types.ts';
import type { ViewState } from './view-state.ts';

export function filterViewRows(
  this: ViewState,
  rows: Row[],
  parents: Map<Row, Row>,
): Row[] {
  const path = (row: Row, field: string): unknown[] => {
    const values: unknown[] = [];
    const visited = new Set<Row>();
    let current: Row | undefined = row;
    while (current && !visited.has(current)) {
      visited.add(current);
      values.unshift(this.table!.resolveValue(current, field));
      current = parents.get(current);
    }
    return values;
  };
  const parentRows = new Set(parents.values());
  const leafPaths = new Map<string, unknown[][]>();
  for (const filter of this.sheetFilters) {
    if (filter.hierarchy)
      leafPaths.set(
        filter.field,
        rows
          .filter((row) => !parentRows.has(row))
          .map((row) => path(row, filter.field)),
      );
  }
  let visible = rows.filter(
    (row) =>
      this.filters.every((filter) =>
        matchesFilter(this.table!.resolveValue(row, filter.field), filter),
      ) &&
      this.sheetFilters.every((filter) =>
        filter.matches(
          this.table!.resolveValue(row, filter.field),
          filter.hierarchy ? path(row, filter.field) : [],
          leafPaths.get(filter.field) ?? [],
        ),
      ),
  );
  if (
    parents.size &&
    this.sheetFilters.length &&
    this.sheetFilters.every((filter) => !filter.hierarchy)
  ) {
    const matches = new Set(visible);
    const included = new Set(visible);
    for (const row of rows) {
      const visited = new Set<Row>();
      let ancestor = parents.get(row);
      while (ancestor && !visited.has(ancestor)) {
        visited.add(ancestor);
        if (matches.has(row)) included.add(ancestor);
        if (matches.has(ancestor)) included.add(row);
        ancestor = parents.get(ancestor);
      }
    }
    for (const row of this.hierarchyFilterRows) included.add(row);
    visible = rows.filter((row) => included.has(row));
  }
  return visible;
}
