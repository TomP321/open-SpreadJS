import type { Row } from './types.ts';
import type { TableState } from './table-state.ts';

export function applyBatchResponse(
  this: TableState,
  response: unknown,
  changes: { dataItem: Row }[],
): { data: Row[]; cancel: boolean; eventName: string } | undefined {
  if (
    !Array.isArray(response) ||
    response.length < changes.length ||
    response.some((item) => item == null)
  )
    return;
  for (const [row, change] of this.changes) {
    if (change.type !== 'delete') continue;
    const index = Math.min(
      this.sourceIndexes.get(row) ?? this.rows!.length,
      this.rows!.length,
    );
    this.rows!.splice(index, 0, row);
    const source = this.remoteSnapshot.find(
      (entry) => entry.row === row,
    )?.source;
    if (source && this.sourceRows) {
      this.sourceItems.set(row, source);
      this.sourceRows.splice(index, 0, source);
    }
    this.changes.delete(row);
  }
  this.revision++;
  return {
    data: changes.map((change) => change.dataItem),
    cancel: false,
    eventName: 'ChangesSubmitted',
  };
}
