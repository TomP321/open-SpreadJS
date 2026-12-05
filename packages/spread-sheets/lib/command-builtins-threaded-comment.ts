import type { IReply } from './threaded-comments.ts';
import { sheetAt, num } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';

export const threadedCommentCommands: Record<string, SweepCommand> = {
  /* TASK 157 item 5 (`.probe/t157/k45-link-api.mjs`, `k47-comment-commands.mjs`,
   * `k63-threaded.mjs`): the trial registers the threaded-comment commands `addThreadedComment`
   * (headless: answers `true`, creates an empty thread and records itself) and
   * `removeThreadedComment` (headless: `true` when a thread existed, `undefined` when not).
   * Its cell menu records the insert as `gc.spread.contextMenu.insertThreadedComment` and the
   * menu delete as `removeThreadedComment`. */
  addThreadedComment: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context, options);
      const row = num(options.row),
        col = num(options.col);
      if (!sheet || row === undefined || col === undefined) return false;
      if (isUndo === true) {
        sheet.threadedComments.remove(row, col);
        return true;
      }
      if (sheet.threadedComments.get(row, col)) return true; // trial: the thread already exists, still answers true
      sheet.threadedComments.add(row, col);
      return true;
    },
  },
  removeThreadedComment: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context, options);
      const row = num(options.row),
        col = num(options.col);
      if (!sheet || row === undefined || col === undefined) return false;
      if (isUndo === true) {
        // Undo stores the thread’s reply records in the open options payload.
        const replies = Array.isArray(options.replies)
          ? (options.replies as IReply[])
          : undefined;
        sheet.threadedComments.add(row, col, replies);
        return true;
      }
      const thread = sheet.threadedComments.get(row, col);
      if (!thread) return undefined; // trial k47 D_removeThreadedComment: nothing there, nothing recorded
      options.replies = thread.all().map((reply) => ({ ...reply }));
      sheet.threadedComments.remove(row, col);
      return true;
    },
  },
};
