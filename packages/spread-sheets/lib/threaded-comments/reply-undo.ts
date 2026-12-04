import type { Worksheet } from '../worksheet.ts';
import type { IReply } from './types.ts';
import { snapshotThread, restoreThread, type ThreadLocation } from './undo-state.ts';

/** Append a reply at a cell (creating its thread if absent); undo restores the pre-action conversation. */
export class AddThreadedCommentReplyUndoAction {
  private before: { replies: IReply[]; resolved: boolean } | undefined;
  constructor(private sheet: Worksheet, private at: ThreadLocation) { this.before = snapshotThread(sheet, at.row, at.col); }
  execute(reply?: Partial<IReply> | string): boolean { const thread = this.sheet.threadedComments.add(this.at.row, this.at.col) ?? this.sheet.threadedComments.get(this.at.row, this.at.col); thread?.add(reply ?? ''); return true; }
  undo(): boolean { restoreThread(this.sheet, this.at.row, this.at.col, this.before); return true; }
}

/** Remove a reply by index, keeping a snapshot of its conversation for undo; execute returns true even when nothing is removed. */
export class RemoveThreadedCommentReplyUndoAction {
  private before: { replies: IReply[]; resolved: boolean } | undefined;
  constructor(private sheet: Worksheet, private at: ThreadLocation) { this.before = snapshotThread(sheet, at.row, at.col); }
  execute(index: number): boolean { this.sheet.threadedComments.get(this.at.row, this.at.col)?.remove(index); return true; }
  undo(): boolean { restoreThread(this.sheet, this.at.row, this.at.col, this.before); return true; }
}

/** Replace a reply by index, keeping a snapshot of its conversation for undo; execute returns true even for a missing thread. */
export class UpdateThreadedCommentReplyUndoAction {
  private before: { replies: IReply[]; resolved: boolean } | undefined;
  constructor(private sheet: Worksheet, private at: ThreadLocation) { this.before = snapshotThread(sheet, at.row, at.col); }
  execute(index: number, reply?: Partial<IReply>): boolean { this.sheet.threadedComments.get(this.at.row, this.at.col)?.set(index, reply ?? {}); return true; }
  undo(): boolean { restoreThread(this.sheet, this.at.row, this.at.col, this.before); return true; }
}
