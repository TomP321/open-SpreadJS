import type { Row } from './types.ts';
import type { ViewState } from './view-state.ts';

export function sortHierarchyRows(
  this: ViewState,
  rows: Row[],
  parents: Map<Row, Row>,
  visible: Row[],
): Row[] {
  if (this.sorts)
    visible.sort((a, b) => {
      for (const sort of this.sorts!) {
        const left = this.table!.resolveValue(a, sort.field),
          right = this.table!.resolveValue(b, sort.field);
        if (sort.compare) {
          const comparison = sort.compare(
            left,
            right,
            sort.ascending !== false,
          );
          if (comparison) return comparison;
        } else {
          let comparison = 0;
          if (left !== right) {
            if (left == null) comparison = -1;
            else if (right == null) comparison = 1;
            else comparison = left < right ? -1 : 1;
          }
          if (comparison)
            return sort.ascending === false ? -comparison : comparison;
        }
      }
      return 0;
    });
  const orderField = Object.entries(
    this.table?.options.schema?.columns ?? {},
  ).find(([, column]) => column.dataType === 'rowOrder')?.[0];
  if (parents.size && (this.sorts || orderField) && !this.groups.length) {
    const children = new Map<Row | undefined, Row[]>();
    const visibleSet = new Set(visible);
    for (const row of visible) {
      const parent = parents.get(row);
      const bucket =
        children.get(parent && visibleSet.has(parent) ? parent : undefined) ??
        [];
      bucket.push(row);
      children.set(
        parent && visibleSet.has(parent) ? parent : undefined,
        bucket,
      );
    }
    if (!this.sorts && orderField) {
      // Trial (.probe/api-sweep-item4d/f/g.json): a move that ties the previous sibling's
      // rowOrder puts the moved (later-updated) row first; rows without rowOrder values
      // (nested ChildrenPath children) take their sequence rank within the sibling group.
      const storageIndex = new Map<Row, number>();
      rows.forEach((row, index) => storageIndex.set(row, index));
      for (const bucket of children.values()) {
        const rank = new Map(bucket.map((row, index) => [row, index]));
        const effective = (row: Row): number => {
          const value = Number(row[orderField]);
          return Number.isNaN(value) ? (rank.get(row) ?? 0) : value;
        };
        bucket.sort(
          (a, b) =>
            effective(a) - effective(b) ||
            (storageIndex.get(b) ?? 0) - (storageIndex.get(a) ?? 0),
        );
      }
    }
    const flattened: Row[] = [];
    const pending = [...(children.get(undefined) ?? [])].reverse();
    while (pending.length) {
      const child = pending.pop()!;
      flattened.push(child);
      const descendants = children.get(child) ?? [];
      for (let i = descendants.length - 1; i >= 0; i--)
        pending.push(descendants[i]!);
    }
    visible = flattened;
  }
  return visible;
}
