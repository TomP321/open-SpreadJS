import type { Row } from './types.ts';
import type { ViewState } from './view-state.ts';
import { normalizeCustomHierarchy } from './normalize-custom-hierarchy.ts';

export function insertCustomHierarchyItem(this: ViewState, operation: string, index: number, item?: Row): void {
  const table = this.table;
  const hierarchy = table?.options.schema?.hierarchy;
  const unparse = hierarchy?.unparse;
  const order = Object.entries(table?.options.schema?.columns ?? {}).find(([, column]) => column.dataType === 'rowOrder')?.[0];
  if (!table || !hierarchy || !order || !item) return;
  if (!unparse) return;
  const rows = this.orderedRows();
  const selected = rows[index];
  if (!selected) return;
  const all = Array.from({ length: table.rowCount() }, (_, i) => table.get(i)!);
  const parents = this.hierarchyParents(all);
  const parent = operation === 'addBelow' ? selected : parents.get(selected);
  // Trial (TASK 49 item 4, .probe/tablesheet-comparison-chunkD.json): the rowOrder
  // neighbors come from the natural sibling list; the storage slot follows the display
  // next sibling in a filtered/sorted view (same rule as the Parent path); unparse
  // re-normalizes ids from the natural order across hidden siblings too.
  const natural = (row?: Row): Row[] => all
    .filter(candidate => parents.get(candidate) === row)
    .sort((a, b) => Number(a[order]) - Number(b[order]));
  const siblingGroup = natural(parent);
  const childGroup = natural(selected);
  const sourceIndex = siblingGroup.indexOf(selected);
  const after = operation === 'addAfter' || operation === 'addBelow';
  const before = operation === 'addBelow' ? childGroup.at(-1) ?? selected
    : after ? selected : siblingGroup[sourceIndex - 1] ?? parent;
  // Trial (.probe/api-sweep-item4b.json nestedCustom:addHierarchyItemAfter): the successor
  // for the rowOrder allocation is the natural-order row after the anchor across ALL rows
  // (a child counts - '1.2' at 2 gets 2.5 between it and its child '1.2.1' at 3).
  const nextThreshold = Number((operation === 'addBelow' ? childGroup.at(-1) ?? selected : selected)[order]);
  const next = after
    ? all.filter(candidate => Number(candidate[order]) > nextThreshold)
      .sort((a, b) => Number(a[order]) - Number(b[order]))[0]
    : selected;
  const a = before ? Number(before[order]) : undefined;
  const b = next ? Number(next[order]) : undefined;
  const value = a === undefined ? (b ?? 1) - 1 : b === undefined ? a + 1 : (a + b) / 2;
  const siblingIndex = operation === 'addBelow' ? childGroup.length
    : operation === 'addBefore' ? sourceIndex : sourceIndex + 1;
  const id = unparse({ data: undefined, index: siblingIndex, parentData: parent });
  let position = table.indexOf(selected);
  if (after) {
    position++;
    while (position < all.length) {
      let ancestor = parents.get(all[position]!);
      while (ancestor && ancestor !== selected) ancestor = parents.get(ancestor);
      if (!ancestor) break;
      position++;
    }
    const displaySiblings = rows.filter(row => parents.get(row) === parents.get(selected));
    const displayNext = displaySiblings[displaySiblings.indexOf(selected) + 1];
    if ((this.sorts?.length || this.sheetFilters.length) && displayNext) position = table.indexOf(displayNext);
  }
  table.insertItem(position, { ...item, [hierarchy.column]: id, [order]: value });
  const inserted = table.get(position)!;
  parents.set(inserted, parent!);
  if (this.sheetFilters.length && this.sheetFilters.every(filter => !filter.hierarchy)) {
    this.filteredHierarchyInsertions.add(inserted);
  }
  const children = new Map<Row | undefined, Row[]>();
  for (const row of Array.from({ length: table.rowCount() }, (_, i) => table.get(i)!)) {
    const siblings = children.get(parents.get(row));
    if (siblings) siblings.push(row); else children.set(parents.get(row), [row]);
  }
  normalizeCustomHierarchy(table, hierarchy, unparse, children, order);
  this.cachedRows = undefined;
}
