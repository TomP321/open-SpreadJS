import { sendRemote } from './transport.ts';
import type { Row } from './types.ts';
import type { TableState } from './table-state.ts';

export function insertTableItem(
  this: TableState,
  index: number,
  item: Row,
): void {
  this.revision++;
  const row = { ...item };
  this.sourceIndexes.set(row, this.nextSourceIndex++);
  (this.rows ??= []).splice(index, 0, row);
  if (this.options.schema?.columns && this.sourceRows) {
    const source: Row = {};
    this.sourceItems.set(row, source);
    this.writeSource(row, row);
    this.sourceRows.splice(index, 0, source);
  }
  this.changes.set(row, { type: 'insert' });
}

export function updateTableItem(
  this: TableState,
  index: number,
  values: Row,
): void {
  this.revision++;
  const row = this.rows?.[index];
  if (!row) return;
  let change = this.changes.get(row);
  if (!change) {
    change = { type: 'update', oldDataItem: {} };
    this.changes.set(row, change);
  }
  if (change.type === 'update') {
    for (const key of Object.keys(values))
      if (!(key in change.oldDataItem!)) change.oldDataItem![key] = row[key];
  }
  Object.assign(row, values);
  this.writeSource(row, values);
}

export function removeTableItems(this: TableState, indexes: number[]): void {
  this.revision++;
  const removed: Row[] = [];
  for (const index of [...indexes].sort((a, b) => b - a)) {
    const row = this.rows?.splice(index, 1)[0];
    if (row) {
      if (this.changes.get(row)?.type !== 'insert') removed.unshift({ ...row });
      const source = this.sourceItems.get(row);
      if (source && this.sourceRows) {
        const parent = this.childParents.get(row);
        const parentSource = parent && this.sourceItems.get(parent);
        const children =
          parentSource && this.options.schema?.hierarchy
            ? parentSource[this.options.schema.hierarchy.column]
            : undefined;
        // ChildrenPath stores source rows in the checked nested array.
        const container = Array.isArray(children)
          ? (children as Row[])
          : this.sourceRows;
        const sourceIndex = container.indexOf(source);
        if (sourceIndex >= 0) container.splice(sourceIndex, 1);
        this.sourceItems.delete(row);
        this.childParents.delete(row);
      }
      if (
        this.options.remote &&
        this.options.batch &&
        this.changes.get(row)?.type !== 'insert'
      ) {
        this.changes.set(row, { type: 'delete', index: index - 1 });
      } else this.changes.delete(row);
    }
  }
  if (
    removed.length &&
    this.options.autoSync &&
    !this.options.batch &&
    this.options.remote?.delete
  ) {
    void sendRemote(this.options.remote.delete, removed, 'DELETE').catch(
      (error) => console.warn('GC.Data delete failed', error),
    );
  }
}
