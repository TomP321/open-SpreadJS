import type { DesignerApi as Designer } from "../designer-api.ts";
import { activeSheet, topCell } from "../commands/actions.ts";
import { setDockPane } from "../dock-panes.ts";

export function executeComment(d: Designer, name: string): boolean {
  switch (name) {
    /* Trial (TASK 75 sweep): a bare execute creates an EMPTY thread at the active cell
     * (no composer, no dialog); only the ribbon path opens the UI composer. */
    case "NewThreadedComment":
      d.commentUi().openThread();
      return true;
    case "gc.spread.contextMenu.insertComment":
      d.commentUi().insertComment();
      return true;
    case "formatComment":
      d.showFormatComment();
      return true;
    case "DeleteThreadedComment": {
      const s = activeSheet(d);
      const p = topCell(s);
      if (s.threadedComments.get(p.row, p.col))
        s.threadedComments.remove(p.row, p.col);
      d.invalidate();
      return true;
    }
    case "gc.spread.contextMenu.deleteComment": {
      const s = activeSheet(d);
      const p = topCell(s);
      s.comments.remove(p.row, p.col);
      d.invalidate();
      return true;
    }
    case "PreviousThreadedComment":
      d.commentUi().stepThread(false);
      d.invalidate();
      return true;
    case "NextThreadedComment":
      d.commentUi().stepThread(true);
      d.invalidate();
      return true;
    case "ShowThreadedComments":
      setDockPane(d, "threaded", !d._showComments);
      return true;
    default:
      return false;
  }
}
