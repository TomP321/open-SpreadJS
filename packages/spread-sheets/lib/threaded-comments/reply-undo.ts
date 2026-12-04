import type { Worksheet } from '../worksheet.ts';
import type { IReply } from './types.ts';
import { snapshotThread, restoreThread, type ThreadLocation } from './undo-state.ts';

export class AddThreadedCommentReplyUndoAction {
  private before: { replies: IReply[]; resolved: boolean } | undefined;
  constructor(private sheet: Worksheet, private at: ThreadLocation) { this.before = snapshotThread(sheet, at.row, at.col); }
  execute(reply?: Partial<IReply> | string): boolean { const thread = this.sheet.threadedComments.add(this.at.row, this.at.col) ?? this.sheet.threadedComments.get(this.at.row, this.at.col); thread?.add(reply ?? ''); return true; }
  undo(): boolean { restoreThread(this.sheet, this.at.row, this.at.col, this.before); return true; }
}

export class RemoveThreadedCommentReplyUndoAction {
  private before: { replies: IReply[]; resolved: boolean } | undefined;
  constructor(private sheet: Worksheet, private at: ThreadLocation) { this.before = snapshotThread(sheet, at.row, at.col); }
  execute(index: number): boolean { this.sheet.threadedComments.get(this.at.row, this.at.col)?.remove(index); return true; }
  undo(): boolean { restoreThread(this.sheet, this.at.row, this.at.col, this.before); return true; }
}

export class UpdateThreadedCommentReplyUndoAction {
  private before: { replies: IReply[]; resolved: boolean } | undefined;
  constructor(private sheet: Worksheet, private at: ThreadLocation) { this.before = snapshotThread(sheet, at.row, at.col); }
  execute(index: number, reply?: Partial<IReply>): boolean { this.sheet.threadedComments.get(this.at.row, this.at.col)?.set(index, reply ?? {}); return true; }
  undo(): boolean { restoreThread(this.sheet, this.at.row, this.at.col, this.before); return true; }
}
