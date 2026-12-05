import type { Worksheet } from '../worksheet.ts';
import type { IReply } from './types.ts';

/* ------------------------------------------------------------------------
 * Threaded-comment undo actions (TASK 44). The trial exposes these action
 * classes on the `ThreadedComments` namespace (probe `tc:keys`; they back its
 * undo journal for comment operations). Our equivalents record/replay the
 * corresponding manager operations. The panel-only view classes
 * (`ThreadedCommentList`, `*Component`, `ThreadedCommentFilterDropdown`) are
 * UI internals excluded from this sweep (see docs/STATUS.md).
 * ---------------------------------------------------------------------- */

export interface ThreadLocation {
  row: number;
  col: number;
}

export function snapshotThread(
  sheet: Worksheet,
  row: number,
  col: number,
): { replies: IReply[]; resolved: boolean } | undefined {
  const thread = sheet.threadedComments.get(row, col);
  if (!thread) return undefined;
  return {
    replies: thread.all().map((reply) => ({
      ...reply,
      message: reply.message.map((block) => ({ ...block })),
    })),
    resolved: thread.resolved(),
  };
}

export function restoreThread(
  sheet: Worksheet,
  row: number,
  col: number,
  state: { replies: IReply[]; resolved: boolean } | undefined,
): void {
  if (!state) {
    sheet.threadedComments.remove(row, col);
    return;
  }
  sheet.threadedComments.remove(row, col);
  const thread = sheet.threadedComments.add(row, col);
  if (thread) {
    thread._load(
      state.replies.map((reply) => ({
        ...reply,
        message: reply.message.map((block) => ({ ...block })),
      })),
      state.resolved,
    );
  }
}
