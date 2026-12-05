import type { Row, Options } from './types.ts';
import type { Table } from './table.ts';

type Hierarchy = NonNullable<NonNullable<Options['schema']>['hierarchy']>;

export function promoteHierarchyRow(
  table: Table,
  hierarchy: Hierarchy,
  key: string | undefined,
  order: string,
  rows: Row[],
  index: number,
  parents: Map<Row, Row>,
  selected: Row,
  parent: Row,
  siblings: Row[],
  siblingIndex: number,
  update: (row: Row, values: Row) => void,
  between: (before: Row | undefined, after: Row | undefined) => number,
): void {
  if (hierarchy.type === 'Level') {
    const level = Number(selected[hierarchy.column]);
    for (const row of rows.slice(index)) {
      if (row !== selected && Number(row[hierarchy.column]) <= level) break;
      update(row, { [hierarchy.column]: Number(row[hierarchy.column]) - 1 });
    }
  } else if (hierarchy.type === 'ChildrenPath') {
    const grandparent = parents.get(parent);
    const parentSiblings = rows.filter(
      (row) => parents.get(row) === grandparent,
    );
    table.reparentHierarchyRow(
      selected,
      grandparent,
      parentSiblings[parentSiblings.indexOf(parent) + 1],
    );
    // Trial (.probe/api-sweep-item4g.json childrenPathOutline:promote(1)): a promoted row
    // without a rowOrder value gets the midpoint between its old parent and the next
    // row of the grandparent group in the display.
    if (Number.isNaN(Number(selected[order])))
      update(selected, {
        [order]: between(
          parent,
          parentSiblings[parentSiblings.indexOf(parent) + 1],
        ),
      });
    for (const sibling of siblings.slice(siblingIndex + 1))
      table.reparentHierarchyRow(sibling, selected);
  } else {
    for (const sibling of siblings.slice(siblingIndex + 1))
      update(sibling, { [hierarchy.column]: selected[key!] });
    update(selected, {
      [hierarchy.column]: parents.get(parent)?.[key!] ?? null,
    });
  }
}
