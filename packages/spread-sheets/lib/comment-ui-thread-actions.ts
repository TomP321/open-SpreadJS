import type { ThreadedComment } from './threaded-comments.ts';
import type { CommentUiState } from './comment-ui-state.ts';

export const commentThreadActions = {
  /** Open the threaded card (New/Reply ribbon commands). */
  openThread(activeCell = true): void {
    const sheet = this.sheet;
    if (!sheet) return;
    const row = sheet.getActiveRowIndex(),
      col = sheet.getActiveColumnIndex();
    const exists = sheet.threadedComments.get(row, col);
    /* TASK 107 (measured on the trial's Review tab): "New Threaded Comment" CREATES the thread
     * at the active cell right away — `threadedComments.all().length` becomes 1 with zero
     * replies, a second New at another cell makes it 2, and Escape (closing the composer without
     * posting) does not remove the empty thread. Ours only created it when a message was posted. */
    if (!exists) sheet.threadedComments.add(row, col);
    this.pendingNewThread = !exists;
    this.closeBox();
    this.showCard(row, col, activeCell);
  },

  deleteThread(): void {
    const sheet = this.sheet;
    if (!sheet) return;
    const cell = this.cardCell ?? {
      row: sheet.getActiveRowIndex(),
      col: sheet.getActiveColumnIndex(),
    };
    if (!sheet.threadedComments.get(cell.row, cell.col)) return;
    sheet.threadedComments.remove(cell.row, cell.col);
    this.closeCard();
  },

  /** Cycle the active cell to the previous/next thread; returns the thread found. */
  stepThread(next: boolean): ThreadedComment | undefined {
    const sheet = this.sheet;
    if (!sheet) return undefined;
    const threads = sheet.threadedComments.all();
    if (!threads.length) return undefined;
    const active =
      sheet.getActiveRowIndex() * 100000 + sheet.getActiveColumnIndex();
    let target = next
      ? (threads.find((t) => t.row() * 100000 + t.col() > active) ?? threads[0])
      : ([...threads]
          .reverse()
          .find((t) => t.row() * 100000 + t.col() < active) ??
        threads[threads.length - 1]);
    sheet.setActiveCell(target.row(), target.col());
    this.pendingNewThread = false;
    this.showCard(target.row(), target.col());
    target = this.cardCell
      ? (sheet.threadedComments.get(this.cardCell.row, this.cardCell.col) ??
        target)
      : target;
    return target;
  },

  /** Reposition overlays after scroll/zoom. */
  sync(): void {
    this.positionBox();
    this.positionCard();
    this.refreshAlwaysShown();
    this.paintConnectors();
  },

  destroy(): void {
    this.layer?.remove();
    this.layer = undefined;
    this.connectorSvg = undefined;
    this.box = undefined;
    this.card = undefined;
  },
} satisfies ThisType<CommentUiState>;
