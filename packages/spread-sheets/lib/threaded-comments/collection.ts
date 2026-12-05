import type { Range } from '../primitives.ts';
import { Events } from '../events.ts';
import type { IReply } from './types.ts';
import { ThreadedComment } from './thread.ts';
import type { ThreadedCommentManager } from './manager.ts';
import { managerState } from './state.ts';

export function addThread(
  manager: ThreadedCommentManager,
  row: number,
  col: number,
  replies?: IReply[],
): ThreadedComment | null {
  const state = managerState(manager);
  let thread = state.threads.get(row)?.get(col);
  if (!thread) {
    thread = new ThreadedComment();
    thread._manager = manager;
    thread._position(row, col);
    let byCol = state.threads.get(row);
    if (!byCol) state.threads.set(row, (byCol = new Map()));
    byCol.set(col, thread);
  }
  // TASK 147 (battery panels.comments): the trial also accepts a single IReply object (or a
  // plain string) here, not only an array — `add(row, col, { text: 'note' })` must not throw.
  if (replies)
    for (const reply of Array.isArray(replies)
      ? replies
      : [replies as unknown as IReply])
      thread.add(reply);
  manager._invalidate();
  return thread;
}

export function clearThreads(
  manager: ThreadedCommentManager,
  range?: Range,
): void {
  const state = managerState(manager);
  if (!range) {
    state.threads.clear();
  } else {
    for (const [row, byCol] of [...state.threads]) {
      for (const col of [...byCol.keys()]) {
        if (range.contains(row, col)) {
          byCol.delete(col);
          state.sheet?._emit(
            Events.ThreadedCommentChanged,
            manager._cellArgs(row, col, undefined, 'reply'),
          );
        }
      }
      if (!byCol.size) state.threads.delete(row);
    }
  }
  manager._invalidate();
}

export function removeThread(
  manager: ThreadedCommentManager,
  row: number,
  col: number,
): ThreadedComment | undefined {
  const state = managerState(manager);
  const byCol = state.threads.get(row);
  const thread = byCol?.get(col);
  if (!thread || !byCol) return undefined;
  byCol.delete(col);
  if (!byCol.size) state.threads.delete(row);
  state.sheet?._emit(
    Events.ThreadedCommentChanged,
    manager._cellArgs(row, col, undefined, 'reply'),
  );
  manager._invalidate();
  return thread;
}

export function sortedThreads(
  manager: ThreadedCommentManager,
): ThreadedComment[] {
  const state = managerState(manager);
  const result: ThreadedComment[] = [];
  for (const row of [...state.threads.keys()].sort((a, b) => a - b)) {
    const byCol = state.threads.get(row)!;
    for (const col of [...byCol.keys()].sort((a, b) => a - b))
      result.push(byCol.get(col)!);
  }
  return result;
}
