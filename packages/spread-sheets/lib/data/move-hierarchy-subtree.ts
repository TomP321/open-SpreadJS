import type { Row } from './types.ts';

export function moveHierarchySubtree(
  operation: string,
  index: number,
  rows: Row[],
  parents: Map<Row, Row>,
  siblings: Row[],
  siblingIndex: number,
): void {
  const isDescendant = (row: Row, ancestor: Row): boolean => {
    const visited = new Set<Row>();
    let current = parents.get(row);
    while (current && !visited.has(current)) {
      if (current === ancestor) return true;
      visited.add(current);
      current = parents.get(current);
    }
    return false;
  };
  const subtreeEnd = (start: number): number => {
    let end = start + 1;
    while (end < rows.length && isDescendant(rows[end]!, rows[start]!)) end++;
    return end;
  };
  const end = subtreeEnd(index);
  const moved = rows.splice(index, end - index);
  const target = siblings[siblingIndex + (operation === 'up' ? -1 : 1)]!;
  const targetIndex = rows.indexOf(target);
  rows.splice(
    operation === 'up' ? targetIndex : subtreeEnd(targetIndex),
    0,
    ...moved,
  );
}
