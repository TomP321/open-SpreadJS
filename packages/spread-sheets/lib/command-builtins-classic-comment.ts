import { Comment } from './comments.ts';
import { sheetAt, num } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';

export const classicCommentCommands: Record<string, SweepCommand> = {
  /* TASK 157 item 5 (`.probe/t157/k44-comment-link.mjs`, `k45-link-api.mjs`, `k47-comment-commands.mjs`
   * on the 19.2.5 trial): the classic-comment commands. Headless the trial's `changeComment` answers
   * `false` with no comment at the cell and `true` with one (its option carries the new text);
   * `deleteComment` answers `true` when it removed a comment (`k45` C: comment present → true,
   * `k47` D: none → undefined); `insertComment` answers undefined and changes nothing headless — the
   * Designer drives it through its own recording bridge. In the trial's UI every one of them lands in
   * `undoManager().getUndoStack()`: `["gc.spread.contextMenu.insertComment", "changeComment", …]`
   * (`.probe/t157/k53-ribbon-comments.mjs`), and one Ctrl+Z walks back exactly one step
   * (`k44` C_undo1/2/3: text "hello note v2" → "hello note" → "" → comment gone). */
  changeComment: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context, options);
      const row = num(options.row),
        col = num(options.col);
      if (!sheet || row === undefined || col === undefined) return false;
      const comment = sheet.comments.get(row, col);
      if (!comment) return false; // trial: false when the cell has no comment
      const next = options.text;
      if (typeof next !== 'string') return false;
      // The Designer recorder passes the pre-commit state (`previous`); a plain command call reads
      // it off the live comment and stores it in `options` so the shared entry replays correctly
      // (the CommandManager hands the SAME options object to undo and redo).
      const previous =
        typeof options.previous === 'string'
          ? new Comment(options.previous)
          : comment.clone();
      if (isUndo === true) {
        if (typeof options.previous !== 'string') return false;
        sheet.comments.set(row, col, new Comment(options.previous));
        return true;
      }
      if (previous.text() === next) return false;
      const after = comment.clone();
      after.text(next); // the clone carries no owner yet: the command path announces nothing itself
      options.previous = previous.text();
      options.text = next;
      sheet.comments.set(row, col, after);
      return true;
    },
  },
  insertComment: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context, options);
      const row = num(options.row),
        col = num(options.col);
      // Headless (no UI session): the trial's `insertComment` changes nothing and records NOTHING
      // (`.probe/t157/k47-comment-commands.mjs` D_insertComment, `k56` A_plain: the trial's undo
      // stack stays empty). `false` is our CommandManager's "no change" answer. The Designer's
      // comment menu runs the same command through its own recording path (`viaDesigner`).
      if (
        !sheet ||
        row === undefined ||
        col === undefined ||
        options.viaDesigner !== true
      )
        return false;
      if (isUndo === true) {
        sheet.comments.remove(row, col);
        return true;
      }
      if (sheet.comments.get(row, col)) return false;
      sheet.comments.add(row, col, '');
      return true;
    },
  },
  deleteComment: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context, options);
      const row = num(options.row),
        col = num(options.col);
      if (!sheet || row === undefined || col === undefined) return false;
      const comment = sheet.comments.get(row, col);
      if (isUndo === true) {
        const snapshot =
          typeof options.text === 'string' ? new Comment(options.text) : null;
        if (snapshot) sheet.comments.set(row, col, snapshot);
        return true;
      }
      // Trial: nothing to remove answers null and records nothing (k47 D_deleteComment, k56
      // A_deleteCmd: the trial's stack stays empty); removing a real comment answers true (k45 C).
      if (!comment) return false;
      options.text = comment.text(); // the replay restores the note the delete removed
      sheet.comments.remove(row, col);
      return true;
    },
  },
};
