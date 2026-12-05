import type { JsonRecord } from '../serialization.ts';
import { ThreadedComment } from './thread.ts';
import type { ThreadedCommentManager } from './manager.ts';
import { managerState } from './state.ts';

export function serializeThreads(manager: ThreadedCommentManager): JsonRecord {
  const result: JsonRecord = {};
  for (const thread of manager.all()) {
    // Each row slot is populated here with a column-keyed record.
    const byRow =
      (result[String(thread.row())] as JsonRecord | undefined) ??
      (result[String(thread.row())] = {});
    byRow[String(thread.col())] = thread.toJSON();
  }
  return result;
}

export function deserializeThreads(
  manager: ThreadedCommentManager,
  data: JsonRecord,
): void {
  const state = managerState(manager);
  state.threads.clear();
  for (const [rowKey, byCol] of Object.entries(data ?? {})) {
    const row = Number(rowKey);
    // Serialized rows and columns are accepted as stored, without coercing their shape.
    for (const [colKey, raw] of Object.entries((byCol as JsonRecord) ?? {})) {
      const col = Number(colKey);
      const thread = new ThreadedComment();
      thread._manager = manager;
      thread._position(row, col);
      thread.fromJSON(raw as JsonRecord); // The column entry is the serialized thread payload.
      let cols = state.threads.get(row);
      if (!cols) state.threads.set(row, (cols = new Map()));
      cols.set(col, thread);
    }
  }
}
