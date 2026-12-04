import type { Worksheet } from '../worksheet.ts';
import type { IReply } from './types.ts';
import { snapshotThread, restoreThread, type ThreadLocation } from './undo-state.ts';
import type { JsonRecord } from '../serialization.ts';

/** Record the previous conversation at a zero-based cell, create a thread, and restore the snapshot on undo. */
export class AddThreadedCommentUndoAction {
  private before: { replies: IReply[]; resolved: boolean } | undefined;
  constructor(private sheet: Worksheet, private at: ThreadLocation) { this.before = snapshotThread(sheet, at.row, at.col); }
  execute(): boolean { this.sheet.threadedComments.add(this.at.row, this.at.col); return true; }
  undo(): boolean { restoreThread(this.sheet, this.at.row, this.at.col, this.before); return true; }
}

/** Snapshot a conversation before deletion so undo can restore its replies and resolved state. */
export class RemoveThreadedCommentUndoAction {
  private before: { replies: IReply[]; resolved: boolean } | undefined;
  constructor(private sheet: Worksheet, private at: ThreadLocation) { this.before = snapshotThread(sheet, at.row, at.col); }
  execute(): boolean { this.sheet.threadedComments.remove(this.at.row, this.at.col); return true; }
  undo(): boolean { restoreThread(this.sheet, this.at.row, this.at.col, this.before); return true; }
}

/** Snapshot a conversation before loading replacement JSON; execute is a no-op without data or an existing thread. */
export class UpdateThreadedCommentUndoAction {
  private before: { replies: IReply[]; resolved: boolean } | undefined;
  constructor(private sheet: Worksheet, private at: ThreadLocation) { this.before = snapshotThread(sheet, at.row, at.col); }
  execute(_after?: JsonRecord): boolean { if (_after) { const thread = this.sheet.threadedComments.get(this.at.row, this.at.col); if (thread) thread.fromJSON(_after); } return true; }
  undo(): boolean { restoreThread(this.sheet, this.at.row, this.at.col, this.before); return true; }
  toJSON(): JsonRecord { return { row: this.at.row, col: this.at.col, before: this.before ? { replies: this.before.replies.map((r) => ({ ...r })), resolved: this.before.resolved } : null }; }
}
