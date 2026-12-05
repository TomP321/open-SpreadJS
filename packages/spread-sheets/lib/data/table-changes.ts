import type { Row } from './types.ts';
import type { TableState } from './table-state.ts';

export function tableChanges(
  this: TableState,
): { type: string; dataItem: Row; oldDataItem?: Row; index: number }[] {
  return [...this.changes].map(([row, change]) => {
    const dataItem =
      change.type !== 'update'
        ? { ...row }
        : Object.fromEntries(
            Object.keys(change.oldDataItem!).map((key) => [key, row[key]]),
          );
    const index =
      change.type === 'delete'
        ? change.index!
        : (this.rows?.indexOf(row) ?? -1);
    return {
      type: change.type,
      dataItem,
      ...(change.oldDataItem ? { oldDataItem: { ...change.oldDataItem } } : {}),
      index,
    };
  });
}

export function resetTableItem(this: TableState, index: number): void {
  this.revision++;
  const row = this.rows?.[index];
  const change = row && this.changes.get(row);
  if (row && change?.type === 'update') {
    Object.assign(row, change.oldDataItem);
    this.writeSource(row, change.oldDataItem!);
    this.changes.delete(row);
  }
}
