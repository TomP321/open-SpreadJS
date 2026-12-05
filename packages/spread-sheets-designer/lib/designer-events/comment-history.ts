import type { DesignerApi as Designer } from '../designer-api.ts';
import type { WorkbookEvents } from './event-types.ts';

export function bindCommentHistory(d: Designer, events: WorkbookEvents): void {
  /* TASK 157 item 5 (`.probe/t157/k44-comment-link.mjs`, `k49-undo-semantics.mjs`, `k53-ribbon-comments.mjs`
   * on the 19.2.5 trial): every comment-text commit — the classic comment editor closing on Escape
   * or on a click elsewhere — records `changeComment` in the workbook's undo stack
   * (`[…, "changeComment"]` after Insert Comment + typing + Escape). A bridge replay
   * (`d._undoBridgeBusy`) must not re-record itself, and only TEXT changes are recorded: the trial's
   * state/display-mode announcements carry no undo entry. */
  const recordCommentChange = (
    _event: unknown,
    args?: {
      propertyName?: string;
      sheetName?: string;
      row?: number;
      col?: number;
      newValue?: unknown;
      oldValue?: unknown;
      viaCommand?: boolean;
    },
  ): void => {
    if (
      d._undoBridgeBusy ||
      args?.propertyName !== 'text' ||
      args.viaCommand === true
    )
      return;
    /* TASK 157 (k44/k53): the trial records the commit as the CORE `changeComment` command, whose
     * replay restores the previous text; recording it through the command manager (not the
     * Designer's JSON bridge) keeps the trial's stack entry and its `undo()` answer identical. */
    try {
      d._undoBridgeBusy = true;
      d.getWorkbook()
        .commandManager()
        .execute({
          cmd: 'changeComment',
          sheetName: args.sheetName ?? d.getWorkbook().getActiveSheet().name(),
          row: args.row,
          col: args.col,
          text: String(args.newValue ?? ''),
          previous: String(args.oldValue ?? ''),
          viaDesigner: true,
          _historyCmd: 'changeComment',
        });
    } catch {
      /* ignore */
    } finally {
      d._undoBridgeBusy = false;
    }
  };
  try {
    d.getWorkbook().bind(events.CommentChanged, recordCommentChange);
    d._workbookHandlers.push([events.CommentChanged, recordCommentChange]);
  } catch {
    /* ignore */
  }
}
