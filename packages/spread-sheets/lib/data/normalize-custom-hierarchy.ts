import type { Row, Options } from './types.ts';
import type { Table } from './table.ts';

export function normalizeCustomHierarchy(
  table: Table,
  hierarchy: NonNullable<NonNullable<Options['schema']>['hierarchy']>,
  unparse: NonNullable<
    NonNullable<NonNullable<Options['schema']>['hierarchy']>['unparse']
  >,
  children: Map<Row | undefined, Row[]>,
  order: string,
): void {
  for (const siblingList of children.values())
    siblingList.sort((x, y) => Number(x[order]) - Number(y[order]));
  const visit = (parentRow?: Row): void => {
    for (const [siblingIndex, row] of (
      children.get(parentRow) ?? []
    ).entries()) {
      const id = unparse({
        data: row,
        index: siblingIndex,
        parentData: parentRow,
      });
      if (row[hierarchy.column] !== id)
        table.updateItem(table.indexOf(row), { [hierarchy.column]: id });
      visit(row);
    }
  };
  visit();
}
