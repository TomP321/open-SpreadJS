import type { Row, Options } from './types.ts';
import type { Table } from './table.ts';
import type { ViewState } from './view-state.ts';

type Hierarchy = NonNullable<NonNullable<Options['schema']>['hierarchy']>;

export function addHierarchyRow(
  this: ViewState,
  operation: string,
  item: Row,
  index: number,
  table: Table,
  hierarchy: Hierarchy,
  key: string | undefined,
  order: string,
  rows: Row[],
  all: Row[],
  parents: Map<Row, Row>,
  selected: Row,
  parent: Row | undefined,
  siblings: Row[],
  siblingIndex: number,
  update: (row: Row, values: Row) => void,
  between: (before: Row | undefined, after: Row | undefined) => number,
): void {
  const after = operation === 'addAfter' || operation === 'addBelow';
  const children = all
    .filter((row) => parents.get(row) === selected)
    .sort((a, b) => Number(a[order]) - Number(b[order]));
  const sourceSiblings =
    this.sorts?.length || this.sheetFilters.length
      ? all
          .filter((row) => parents.get(row) === parent)
          .sort((a, b) => Number(a[order]) - Number(b[order]))
      : siblings;
  const sourceIndex = sourceSiblings.indexOf(selected);
  const newParent = operation === 'addBelow' ? selected : parent;
  let before: Row | undefined;
  if (operation === 'addBelow') before = children.at(-1) ?? selected;
  else before = after ? selected : (sourceSiblings[sourceIndex - 1] ?? parent);
  let end = index + 1;
  while (end < rows.length) {
    let ancestor = parents.get(rows[end]!);
    while (ancestor && ancestor !== selected) ancestor = parents.get(ancestor);
    if (!ancestor) break;
    end++;
  }
  let next: Row | undefined;
  if (operation === 'addBelow') {
    next = all
      .filter(
        (row) =>
          Number(row[order]) > Number((children.at(-1) ?? selected)[order]),
      )
      .sort((a, b) => Number(a[order]) - Number(b[order]))[0];
  } else next = after ? sourceSiblings[sourceIndex + 1] : selected;
  // Trial key order: hierarchy column, then the rowOrder column (probe
  // .probe/tablesheet-comparison-chunkA/C.json: inserted rows serialize
  // `{...item, parentId|level, order}`).
  const hierarchyValues = (): Row => {
    switch (hierarchy.type) {
      case 'Level':
        return {
          [hierarchy.column]:
            Number(selected[hierarchy.column]) +
            (operation === 'addBelow' ? 1 : 0),
        };
      case 'Parent':
        return { [hierarchy.column]: newParent?.[key!] ?? null };
      default:
        return {};
    }
  };
  const values = {
    ...item,
    ...hierarchyValues(),
    [order]: between(before, next),
  };
  let position = table.indexOf(selected);
  if (after) {
    position++;
    while (position < all.length) {
      let ancestor = parents.get(all[position]!);
      while (ancestor && ancestor !== selected)
        ancestor = parents.get(ancestor);
      if (!ancestor) break;
      position++;
    }
    if (
      (this.sorts?.length || this.sheetFilters.length) &&
      siblings[siblingIndex + 1]
    ) {
      position = table.indexOf(siblings[siblingIndex + 1]!);
    }
  }
  table.insertItem(position, values);
  const inserted = table.get(position)!;
  if (
    hierarchy.type === 'Parent' &&
    this.sheetFilters.length &&
    this.sheetFilters.every((filter) => !filter.hierarchy)
  ) {
    this.filteredHierarchyInsertions.add(inserted);
  }
  if (hierarchy.type === 'ChildrenPath') {
    table.reparentHierarchyRow(
      inserted,
      newParent,
      operation === 'addBefore' || operation === 'addAbove' ? selected : next,
    );
  }
  if (operation === 'addAbove') {
    if (hierarchy.type === 'Level') {
      for (const row of rows.slice(index, end))
        update(row, { [hierarchy.column]: Number(row[hierarchy.column]) + 1 });
    } else if (hierarchy.type === 'ChildrenPath')
      table.reparentHierarchyRow(selected, inserted);
    else update(selected, { [hierarchy.column]: values[key!] });
  }
}
