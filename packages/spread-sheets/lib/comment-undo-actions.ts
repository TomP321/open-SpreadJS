import type { JsonRecord } from './serialization.ts';
import type { Worksheet } from './worksheet.ts';
import type { Comment } from './comment-class.ts';

/** Snapshot a classic note and its cell; delete it on execute and restore a copy on undo. */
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

/** Replay a classic note's before/after states at the given cell using the sheet's comments manager. */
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
