import type { JsonRecord } from './serialization.ts';
import type { Worksheet } from './worksheet.ts';
import type { Comment } from './comment-class.ts';

/**
 * Undo action recording a deleted legacy comment (trial: `Comments` namespace
 * exposes `CommentDeleteUndoAction` with `execute`/`undo`, probe
 * `comments:undo-actions`; constructor arity 2).
 */
export class CommentDeleteUndoAction {
  private row: number;
  private col: number;
  private snapshot: Comment;
  constructor(private sheet: Worksheet, comment: Comment) {
    this.row = comment.rowIndex();
    this.col = comment.colIndex();
    this.snapshot = comment.clone();
  }
  /** Performs the deletion. */
  execute(): boolean {
    this.sheet.comments.remove(this.row, this.col);
    return true;
  }
  /** Restores the deleted comment. */
  undo(): boolean {
    this.sheet.comments.set(this.row, this.col, this.snapshot.clone());
    return true;
  }
}

/**
 * Undo action recording a property change of a legacy comment (trial:
 * `CommentPropertyUndoAction` with `execute`/`undo`/`toJSON`).
 */
export class CommentPropertyUndoAction {
  constructor(private sheet: Worksheet, private state: { row: number; col: number; before: Comment; after: Comment }) {}
  /** Applies the recorded new state. */
  execute(): boolean {
    this.sheet.comments.set(this.state.row, this.state.col, this.state.after.clone());
    return true;
  }
  /** Restores the recorded previous state. */
  undo(): boolean {
    this.sheet.comments.set(this.state.row, this.state.col, this.state.before.clone());
    return true;
  }
  toJSON(): { row: number; col: number; before: JsonRecord; after: JsonRecord } {
    return { row: this.state.row, col: this.state.col, before: this.state.before.toJSON(), after: this.state.after.toJSON() };
  }
}
