import type { Row } from './types.ts';
import type { ViewState } from './view-state.ts';
import { moveHierarchySubtree } from './move-hierarchy-subtree.ts';
import { normalizeCustomHierarchy } from './normalize-custom-hierarchy.ts';

export function editCustomHierarchy(this: ViewState, operation: string, index: number, item?: Row, withChildren = true): void {
  const table = this.table;
  const hierarchy = table?.options.schema?.hierarchy;
  const order = Object.entries(table?.options.schema?.columns ?? {}).find(([, col]) => col.dataType === 'rowOrder')?.[0];
  const rows = this.orderedRows();
  const selected = rows[index];
  if (!table || !hierarchy || !order || !selected) return;
  const unparse = hierarchy.unparse;
  if (!unparse) return;
  const all = Array.from({ length: table.rowCount() }, (_, i) => table.get(i)!);
  const parents = this.hierarchyParents(all);
  const children = new Map<Row | undefined, Row[]>();
  for (const row of all) {
    const parent = parents.get(row);
    const siblings = children.get(parent) ?? [];
    siblings.push(row);
    children.set(parent, siblings);
  }
  for (const siblings of children.values()) siblings.sort((a, b) => Number(a[order]) - Number(b[order]));
  const parent = parents.get(selected);
  const siblings = children.get(parent)!;
  const position = siblings.indexOf(selected);
  // Trial: move edits take their neighbors from the DISPLAY sibling sequence and retain
  // the display order afterwards (same rule as the Parent path of hierarchyEdit); ids
  // are re-normalized from the natural (rowOrder) sequence by unparse.
  const displaySiblings = rows.filter(row => parents.get(row) === parent);
  const displayIndex = displaySiblings.indexOf(selected);
  const between = (before?: Row, after?: Row): number => {
    // Trial item4g virtual rank fallback (see hierarchyEdit.between).
    const anchor = (row: Row | undefined): number => {
      if (!row) return NaN;
      const raw = Number(row[order]);
      if (!Number.isNaN(raw)) return raw;
      const rank = displaySiblings.indexOf(row);
      return rank >= 0 ? rank : NaN;
    };
    const a = anchor(before);
    const b = anchor(after);
    return Number.isNaN(a) ? (Number.isNaN(b) ? 0 : b - 1) : Number.isNaN(b) ? a + 1 : (a + b) / 2;
  };
  if (operation === 'addAbove' && item) {
    table.insertItem(table.indexOf(selected), { ...item, [order]: between(siblings[position - 1] ?? parent, selected) });
    const inserted = table.get(table.indexOf(selected) - 1)!;
    siblings[position] = inserted;
    children.set(inserted, [selected]);
  } else if (operation === 'promote' && parent) {
    siblings.splice(position, 1);
    const following = siblings.splice(position);
    children.set(selected, [...(children.get(selected) ?? []), ...following]);
    const upper = children.get(parents.get(parent))!;
    upper.splice(upper.indexOf(parent) + 1, 0, selected);
  } else if (operation === 'demote' && position > 0) {
    const previous = siblings[position - 1]!;
    siblings.splice(position, 1);
    if (!withChildren) siblings.splice(position, 0, ...(children.get(selected) ?? []));
    if (!withChildren) children.set(selected, []);
    children.set(previous, [...(children.get(previous) ?? []), selected]);
  } else if (operation === 'up' && displayIndex > 0) {
    const previous = displaySiblings[displayIndex - 1]!;
    const nextOrder = this.sorts?.length
      ? all.filter(row => parents.get(row) === parent && Number(row[order]) > Number(previous[order]))
        .sort((a, b) => Number(a[order]) - Number(b[order]))[0]
      : undefined;
    table.updateItem(table.indexOf(selected), { [order]: this.sorts?.length
      ? between(previous, nextOrder) : between(displaySiblings[displayIndex - 2] ?? parent ?? previous, previous) });
  } else if (operation === 'down' && displayIndex >= 0 && displayIndex + 1 < displaySiblings.length) {
    const nextSibling = displaySiblings[displayIndex + 1]!;
    table.updateItem(table.indexOf(selected), { [order]: between(nextSibling, rows[rows.indexOf(nextSibling) + 1]) });
  } else return;
  normalizeCustomHierarchy(table, hierarchy, unparse, children, order);
  // Sorted moves retain the display and reposition the selected subtree inside it
  // (mirrors the Parent path); sorted demotes just keep the display as it was.
  if (this.sorts?.length && ((operation === 'up' && displayIndex > 0)
    || (operation === 'down' && displayIndex >= 0 && displayIndex + 1 < displaySiblings.length))) {
    moveHierarchySubtree(operation, index, rows, parents, displaySiblings, displayIndex);
  }
  this.cachedRows = this.sorts?.length && ['demote', 'up', 'down'].includes(operation) ? rows : undefined;
  if (this.cachedRows) this.cachedRevision = table.revision;
}
