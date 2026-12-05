import type { Row } from './types.ts';
import type { TableState } from './table-state.ts';

export function reparentRow(
  this: TableState,
  row: Row,
  parent?: Row,
  before?: Row,
): void {
  const hierarchy = this.options.schema?.hierarchy;
  const source = this.sourceItems.get(row);
  if (hierarchy?.type !== 'ChildrenPath' || !source || !this.sourceRows) return;
  const oldParent = this.childParents.get(row);
  const oldSource = oldParent && this.sourceItems.get(oldParent);
  const oldChildren = oldSource?.[hierarchy.column];
  // ChildrenPath arrays contain source rows by schema; the array check cannot infer the element type.
  const oldContainer = Array.isArray(oldChildren)
    ? (oldChildren as Row[])
    : this.sourceRows;
  const oldIndex = oldContainer.indexOf(source);
  if (oldIndex >= 0) oldContainer.splice(oldIndex, 1);
  const parentSource = parent && this.sourceItems.get(parent);
  if (parentSource && !Array.isArray(parentSource[hierarchy.column]))
    parentSource[hierarchy.column] = [];
  // The preceding guard ensures the dynamic hierarchy field is a source-row array.
  const container = parentSource
    ? (parentSource[hierarchy.column] as Row[])
    : this.sourceRows;
  const beforeSource = before && this.sourceItems.get(before);
  const position = beforeSource ? container.indexOf(beforeSource) : -1;
  container.splice(position < 0 ? container.length : position, 0, source);
  if (parent) this.childParents.set(row, parent);
  else this.childParents.delete(row);
  this.revision++;
}
