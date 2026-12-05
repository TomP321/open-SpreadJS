import type { Worksheet } from '../worksheet.ts';
import type { IReply } from './types.ts';
import type { ThreadedComment } from './thread.ts';
import type { ThreadedCommentManager } from './manager.ts';

interface ThreadPrivateState {
  replies: IReply[];
  resolvedValue: boolean;
}

interface ManagerPrivateState {
  threads: Map<number, Map<number, ThreadedComment>>;
  sheet?: Worksheet;
}

export function threadState(thread: ThreadedComment): ThreadPrivateState {
  // Private members are inaccessible structurally; operate on the original
  // receiver so event callbacks see the live replies and resolution state.
  return thread as unknown as ThreadPrivateState;
}

export function managerState(
  manager: ThreadedCommentManager,
): ManagerPrivateState {
  // Keep the original receiver (including map replacement during callbacks).
  return manager as unknown as ManagerPrivateState;
}
