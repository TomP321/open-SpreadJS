import type { IReply } from './types.ts';
import type { ThreadedComment } from './thread.ts';
import { textToBlocks } from './blocks.ts';
import { threadState } from './state.ts';

export function addReply(
  thread: ThreadedComment,
  reply?: Partial<IReply> | string,
): IReply | null {
  const state = threadState(thread);
  const manager = thread._manager;
  let full: IReply;
  if (typeof reply === 'string' || reply === undefined) {
    full = {
      message: textToBlocks(typeof reply === 'string' ? reply : ''),
      createdAt: new Date(),
      authorId: manager?._currentUser() ?? '',
    };
  } else {
    full = {
      message: reply.message ?? [],
      createdAt: reply.createdAt instanceof Date ? reply.createdAt : new Date(),
      authorId: reply.authorId ?? manager?._currentUser() ?? '',
    };
  }
  if (manager) {
    const args = manager._changingArgs(
      thread,
      'reply',
      state.replies.length,
      full,
      undefined,
    );
    manager._fireChanging(args);
    if (args.cancel) return null;
  }
  state.replies.push(full);
  manager?._fireChanged(
    thread._manager
      ? manager._changingArgs(
          thread,
          'reply',
          state.replies.length - 1,
          full,
          undefined,
        )
      : undefined,
  );
  manager?._notifyMentions(full.message, thread);
  return full;
}

export function removeReply(
  thread: ThreadedComment,
  index: number,
): IReply | null {
  const state = threadState(thread);
  if (index < 0 || index >= state.replies.length) return null;
  const manager = thread._manager;
  const removed = state.replies[index];
  const args = manager?._changingArgs(
    thread,
    'reply',
    index,
    undefined,
    removed,
  );
  if (args) manager?._fireChanging(args);
  if (args?.cancel) return null;
  state.replies.splice(index, 1);
  if (args)
    manager?._fireChanged(
      manager._changingArgs(thread, 'reply', index, undefined, removed),
    );
  return removed;
}

export function setReply(
  thread: ThreadedComment,
  index: number,
  reply: Partial<IReply>,
): void {
  const state = threadState(thread);
  if (index < 0 || index >= state.replies.length) return;
  const manager = thread._manager;
  const old = state.replies[index];
  const next: IReply = {
    message: reply.message ?? [],
    createdAt: reply.createdAt ?? old.createdAt,
    authorId: reply.authorId ?? old.authorId,
  };
  const args = manager?._changingArgs(thread, 'reply', index, next, old);
  if (args) manager?._fireChanging(args);
  if (args?.cancel) return;
  state.replies[index] = next;
  if (args)
    manager?._fireChanged(
      manager._changingArgs(thread, 'reply', index, next, old),
    );
  manager?._notifyMentions(next.message, thread);
}

export function resolveThread(
  thread: ThreadedComment,
  resolved?: boolean,
): boolean {
  const state = threadState(thread);
  if (resolved === undefined) return state.resolvedValue;
  const next = Boolean(resolved);
  if (next === state.resolvedValue) return state.resolvedValue;
  const manager = thread._manager;
  const args = manager?._changingArgs(
    thread,
    'resolved',
    -1,
    next,
    state.resolvedValue,
  );
  if (args) manager?._fireChanging(args);
  if (args?.cancel) return state.resolvedValue;
  state.resolvedValue = next;
  if (args)
    manager?._fireChanged(
      manager._changingArgs(thread, 'resolved', -1, next, !next),
    );
  manager?._invalidate();
  return state.resolvedValue;
}
