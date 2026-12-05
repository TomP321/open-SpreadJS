import { sendRemote } from './transport.ts';
import type { Row } from './types.ts';
import type { TableState } from './table-state.ts';

export function saveTableItem(this: TableState, index: number): void {
  const row = this.rows?.[index];
  if (!row) return;
  if (!this.options.remote) {
    this.changes.delete(row);
    return;
  }
  const change = this.changes.get(row);
  if (
    !this.options.autoSync ||
    this.options.batch ||
    !change ||
    change.type === 'delete'
  )
    return;
  const request =
    this.options.remote[change.type === 'insert' ? 'create' : 'update'];
  if (!request) return;
  const saved = { ...row };
  void sendRemote(request, saved, 'POST')
    .then((response) => {
      if (response != null && this.changes.get(row) === change) {
        Object.assign(row, saved);
        if (typeof response === 'object') {
          for (const key of Object.keys(this.columns ?? {})) {
            // The response is an object with the checked own column key; its value stays unknown.
            if (Object.prototype.hasOwnProperty.call(response, key))
              row[key] = (response as Row)[key];
          }
        }
        this.writeSource(row, row);
        this.revision++;
        this.changes.delete(row);
      }
    })
    .catch((error) => console.warn('GC.Data save failed', error));
}

export function cancelTableChanges(this: TableState): void {
  this.revision++;
  if (!this.options.remote || !this.options.batch) return;
  for (const entry of this.remoteSnapshot) {
    for (const key of Object.keys(entry.row)) delete entry.row[key];
    Object.assign(entry.row, entry.values);
    if (entry.source && entry.sourceValues) {
      for (const key of Object.keys(entry.source)) delete entry.source[key];
      Object.assign(entry.source, entry.sourceValues);
      this.sourceItems.set(entry.row, entry.source);
    }
  }
  this.rows = this.remoteSnapshot.map((entry) => entry.row);
  if (this.options.schema?.columns && this.sourceRows) {
    this.sourceRows.splice(
      0,
      this.sourceRows.length,
      ...this.remoteSnapshot.map((entry) => entry.source!),
    );
  }
  this.changes.clear();
}
