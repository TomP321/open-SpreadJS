import type { Row } from './types.ts';
import type { ViewState } from './view-state.ts';

export function hierarchyLevels(this: ViewState): number[] {
  const rows = this.orderedRows();
  const all = Array.from({ length: this.length() }, (_, index) =>
    this.table!.get(index)!,
  );
  const parents = this.hierarchyParents(all);
  const levels = new Map<Row, number>();
  return rows.map((row) => {
    const path: Row[] = [];
    const visited = new Set<Row>();
    let current: Row | undefined = row;
    while (current && !visited.has(current) && !levels.has(current)) {
      visited.add(current);
      path.push(current);
      current = parents.get(current);
    }
    let level = current && levels.has(current) ? levels.get(current)! + 1 : 0;
    for (let index = path.length - 1; index >= 0; index--)
      levels.set(path[index]!, level++);
    return levels.get(row) ?? 0;
  });
}
