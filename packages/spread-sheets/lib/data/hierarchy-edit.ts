import { notImplemented } from '../not-implemented.ts';
import type { Row } from './types.ts';
import type { ViewState } from './view-state.ts';
import { addHierarchyRow } from './hierarchy-add.ts';
import { promoteHierarchyRow } from './hierarchy-promote.ts';
import { moveHierarchySubtree } from './move-hierarchy-subtree.ts';

export function hierarchyEdit(
  this: ViewState,
  operation: string,
  index: number,
  item?: Row,
  withChildren = true,
): void {
  const table = this.table;
  const hierarchy = table?.options.schema?.hierarchy;
  if (!table || !hierarchy) return;
  if (
    this.sheetFilters.length &&
    this.sheetFilters.every((filter) => !filter.hierarchy)
  ) {
    for (const row of this.orderedRows()) this.hierarchyFilterRows.add(row);
  }
  if (
    hierarchy.type === 'Custom' &&
    (operation === 'addBefore' ||
      operation === 'addAfter' ||
      operation === 'addBelow')
  ) {
    this.insertCustomHierarchyItem(operation, index, item);
    return;
  }
  if (hierarchy.type === 'Custom') {
    this.editCustomHierarchy(operation, index, item, withChildren);
    return;
  }
  if (
    hierarchy.type !== 'Parent' &&
    hierarchy.type !== 'Level' &&
    hierarchy.type !== 'ChildrenPath'
  ) {
    return notImplemented(`GC.Data hierarchy editing ${hierarchy.type}`);
  }
  const key = Object.entries(table.options.schema?.columns ?? {}).find(
    ([, column]) => column.isPrimaryKey,
  )?.[0];
  const order = Object.entries(table.options.schema?.columns ?? {}).find(
    ([, column]) => column.dataType === 'rowOrder',
  )?.[0];
  if ((!key && hierarchy.type === 'Parent') || !order) return;
  const rows = this.orderedRows();
  const selected = rows[index];
  if (!selected) return;
  const all = Array.from({ length: table.rowCount() }, (_, i) => table.get(i)!);
  const parents = this.hierarchyParents(all);
  const parent = parents.get(selected);
  const siblings = rows.filter((row) => parents.get(row) === parent);
  const siblingIndex = siblings.indexOf(selected);
  const update = (row: Row, values: Row): void =>
    table.updateItem(table.indexOf(row), values);
  const between = (before: Row | undefined, after: Row | undefined): number => {
    // Trial (item4g): rows without a rowOrder value (nested ChildrenPath children) use
    // their sequence rank in the display sibling group as effective order anchor.
    const anchor = (row: Row | undefined): number => {
      if (!row) return NaN;
      const raw = Number(row[order]);
      if (!Number.isNaN(raw)) return raw;
      const rank = siblings.indexOf(row);
      return rank >= 0 ? rank : NaN;
    };
    const beforeOrder = anchor(before);
    const afterOrder = anchor(after);
    if (Number.isNaN(beforeOrder))
      return Number.isNaN(afterOrder) ? 0 : afterOrder - 1;
    if (Number.isNaN(afterOrder)) return beforeOrder + 1;
    return (beforeOrder + afterOrder) / 2;
  };
  switch (true) {
    case operation.startsWith('add') && !!item: {
      addHierarchyRow.call(
        this,
        operation,
        item,
        index,
        table,
        hierarchy,
        key,
        order,
        rows,
        all,
        parents,
        selected,
        parent,
        siblings,
        siblingIndex,
        update,
        between,
      );
      break;
    }
    case operation === 'promote' && !!parent: {
      promoteHierarchyRow(
        table,
        hierarchy,
        key,
        order,
        rows,
        index,
        parents,
        selected,
        parent,
        siblings,
        siblingIndex,
        update,
        between,
      );
      break;
    }
    case operation === 'demote' && (siblingIndex > 0 || !!this.sorts?.length): {
      // A sorted view selects the row, but the trial chooses its new parent
      // from the underlying row-order sequence rather than the displayed sort.
      const previous = this.sorts?.length
        ? all
            .filter(
              (row) =>
                parents.get(row) === parent &&
                Number(row[order]) < Number(selected[order]),
            )
            .sort((a, b) => Number(b[order]) - Number(a[order]))[0]
        : siblings[siblingIndex - 1];
      if (!previous) return;
      if (hierarchy.type === 'Level') {
        const level = Number(selected[hierarchy.column]);
        for (const row of rows.slice(index)) {
          if (
            row !== selected &&
            (Number(row[hierarchy.column]) <= level || !withChildren)
          )
            break;
          update(row, {
            [hierarchy.column]: Number(row[hierarchy.column]) + 1,
          });
        }
      } else if (hierarchy.type === 'ChildrenPath') {
        if (!withChildren)
          for (const child of rows.filter(
            (row) => parents.get(row) === selected,
          )) {
            table.reparentHierarchyRow(child, parent);
          }
        table.reparentHierarchyRow(selected, previous);
      } else {
        if (!withChildren)
          for (const child of rows.filter(
            (row) => parents.get(row) === selected,
          )) {
            update(child, { [hierarchy.column]: parent?.[key!] ?? null });
          }
        update(selected, { [hierarchy.column]: previous[key!] });
      }
      break;
    }
    case operation === 'up' && siblingIndex > 0: {
      const previous = siblings[siblingIndex - 1]!;
      const nextOrder = this.sorts?.length
        ? all
            .filter(
              (row) =>
                parents.get(row) === parent &&
                Number(row[order]) > Number(previous[order]),
            )
            .sort((a, b) => Number(a[order]) - Number(b[order]))[0]
        : undefined;
      // Trial (.probe/api-sweep-item4d/f.json parent:moveUp(4)): a root group without a
      // predecessor row anchors at the previous sibling's own order value.
      update(selected, {
        [order]: this.sorts?.length
          ? between(previous, nextOrder)
          : between(siblings[siblingIndex - 2] ?? parent ?? previous, previous),
      });
      break;
    }
    case operation === 'down' &&
      siblingIndex >= 0 &&
      siblingIndex + 1 < siblings.length: {
      // Trial (parent/level:moveDown(1)): the upper anchor is the DISPLAY row after the
      // next sibling (a subtree child counts: '1.2'->child '1.2.1' anchors 2.5, '4'->'5' 3.5).
      const nextSibling = siblings[siblingIndex + 1]!;
      update(selected, {
        [order]: between(nextSibling, rows[rows.indexOf(nextSibling) + 1]),
      });
      break;
    }
    default:
      break;
  }
  // Sorted hierarchy edits retain the display order until the next refresh.
  // Moves reposition the selected subtree within that existing order.
  if (
    this.sorts?.length &&
    ((operation === 'up' && siblingIndex > 0) ||
      (operation === 'down' &&
        siblingIndex >= 0 &&
        siblingIndex + 1 < siblings.length))
  ) {
    moveHierarchySubtree(
      operation,
      index,
      rows,
      parents,
      siblings,
      siblingIndex,
    );
  }
  this.cachedRows =
    this.sorts?.length && ['demote', 'up', 'down'].includes(operation)
      ? rows
      : undefined;
  if (this.cachedRows) this.cachedRevision = table.revision;
}
