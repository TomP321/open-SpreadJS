import type { Row } from './types.ts';
import type { ViewState } from './view-state.ts';

export function hierarchyParents(this: ViewState, rows: Row[]): Map<Row, Row> {
  const result = new Map<Row, Row>();
  const hierarchy = this.table?.options.schema?.hierarchy;
  if (!hierarchy || !this.table) return result;
  if (hierarchy.type === 'Level') {
    const stack: { row: Row; level: number }[] = [];
    for (const row of rows) {
      const level = Number(this.table.resolveValue(row, hierarchy.column));
      while (stack.length && stack[stack.length - 1]!.level >= level)
        stack.pop();
      if (stack.length) result.set(row, stack[stack.length - 1]!.row);
      stack.push({ row, level });
    }
  } else if (hierarchy.type === 'ChildrenPath') {
    for (const row of rows) {
      const parent = this.table.hierarchyParent(row);
      if (parent) result.set(row, parent);
    }
  } else if (hierarchy.type === 'Parent' || hierarchy.type === 'Custom') {
    const key = Object.entries(this.table.options.schema?.columns ?? {}).find(
      ([, col]) => col.isPrimaryKey,
    )?.[0];
    if (!key) return result;
    const byKey = new Map(
      rows.map((row) => [this.table!.resolveValue(row, key), row]),
    );
    rows.forEach((row, index) => {
      const parentKey =
        hierarchy.type === 'Custom'
          ? hierarchy.parse?.({ data: row, index })
          : this.table!.resolveValue(row, hierarchy.column);
      const parent = byKey.get(parentKey);
      if (parent && parent !== row) result.set(row, parent);
    });
  }
  return result;
}
