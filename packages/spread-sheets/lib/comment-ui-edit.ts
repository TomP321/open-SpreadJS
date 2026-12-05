import { Events } from './events.ts';
import type { CommentUiState } from './comment-ui-state.ts';

export const commentEditMethods = {
  /** Commit any open classic-comment editor (state -> idle). Clicking the same cell keeps it open. */
  commit(keepRow = -1, keepCol = -1): void {
    const box = this.box;
    if (!box || box.kind !== 'comment') return;
    if (box.row === keepRow && box.col === keepCol) return;
    const sheet = this.sheet;
    const comment = sheet?.comments.get(box.row, box.col);
    if (comment && box.textarea) {
      const value = box.textarea.value;
      if (value !== comment.text()) {
        // TASK 137: `Comment.text()` now fires the `CommentChanged`('text') itself (single source,
        // same event as the API path), so the UI does not emit it a second time.
        comment.text(value);
      }
      if (comment.commentState() !== 3) {
        comment.commentState(3);
        sheet?._emit(Events.CommentChanged, {
          sheet,
          sheetName: sheet.name(),
          comment,
          row: box.row,
          col: box.col,
          propertyName: 'commentState',
          newValue: 3,
          oldValue: 1,
        });
      }
    }
    this.closeBox();
  },

  /** Escape handling; returns true when consumed. */
  keydown(event: KeyboardEvent): boolean {
    if (event.key !== 'Escape' || !this.isOpen()) return false;
    if (this.box?.textarea) {
      this.commit();
      return true;
    }
    if (this.card) {
      this.closeCard();
      return true;
    }
    this.closeBox();
    return true;
  },

  /** Insert a classic comment at the active cell and open its editor. */
  insertComment(): void {
    const sheet = this.sheet;
    if (!sheet) return;
    const row = sheet.getActiveRowIndex(),
      col = sheet.getActiveColumnIndex();
    let comment = sheet.comments.get(row, col);
    if (!comment) comment = sheet.comments.add(row, col, '');
    comment._materialize();
    comment.commentState(2);
    sheet._emit(Events.CommentChanged, {
      sheet,
      sheetName: sheet.name(),
      comment,
      row,
      col,
      propertyName: 'commentState',
      newValue: 2,
    });
    this.closeCard();
    this.openEditor(row, col, 2);
  },

  /** Edit the classic comment at the active cell (state 2). */
  editComment(): void {
    const sheet = this.sheet;
    if (!sheet) return;
    const row = sheet.getActiveRowIndex(),
      col = sheet.getActiveColumnIndex();
    const comment = sheet.comments.get(row, col);
    if (!comment) return;
    comment._materialize();
    comment.commentState(2);
    sheet._emit(Events.CommentChanged, {
      sheet,
      sheetName: sheet.name(),
      comment,
      row,
      col,
      propertyName: 'commentState',
      newValue: 2,
    });
    this.closeCard();
    this.openEditor(row, col, 2);
  },

  /** Toggle display mode of all comments (Show/Hide Comments command). */
  toggleComments(): void {
    const sheet = this.sheet;
    if (!sheet) return;
    for (const comment of sheet.comments.all())
      comment.displayMode(comment.displayMode() === 1 ? 2 : 1);
    this.refreshAlwaysShown();
    sheet._invalidate();
  },
} satisfies ThisType<CommentUiState>;
