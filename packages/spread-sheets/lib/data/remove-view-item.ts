import type { Row } from './types.ts';
import type { ViewState } from './view-state.ts';

export function removeViewItem(this: ViewState, index: number): void {
  const rows = this.orderedRows();
  const selected = rows[index];
  if (!selected || !this.table) return;
  const allRows = Array.from({ length: this.length() }, (_, i) =>
    this.table!.get(i)!,
  );
  const parents = this.hierarchyParents(allRows);
  const children = new Map<Row, Row[]>();
  for (const [child, parent] of parents) {
    const siblings = children.get(parent) ?? [];
    siblings.push(child);
    children.set(parent, siblings);
  }
  const removed = new Set<Row>();
  const pending = [selected];
  while (pending.length) {
    const row = pending.pop()!;
    if (removed.has(row)) continue;
    removed.add(row);
    pending.push(...(children.get(row) ?? []));
  }
  this.table.removeItems(
    allRows.flatMap((row, i) => (removed.has(row) ? [i] : [])),
  );
}
