import type { Worksheet } from '../worksheet.ts';
import type { IReply } from './types.ts';
import {
  snapshotThread,
  restoreThread,
  type ThreadLocation,
} from './undo-state.ts';

/** Aggiunge una risposta in una cella (creando la conversazione se assente); undo ripristina la conversazione precedente all'azione. */
export class AddThreadedCommentReplyUndoAction {
  private before: { replies: IReply[]; resolved: boolean } | undefined;
  constructor(
    private sheet: Worksheet,
    private at: ThreadLocation,
  ) {
    this.before = snapshotThread(sheet, at.row, at.col);
  }
  execute(reply?: Partial<IReply> | string): boolean {
    const thread =
      this.sheet.threadedComments.add(this.at.row, this.at.col) ??
      this.sheet.threadedComments.get(this.at.row, this.at.col);
    thread?.add(reply ?? '');
    return true;
  }
  undo(): boolean {
    restoreThread(this.sheet, this.at.row, this.at.col, this.before);
    return true;
  }
}

/** Rimuove una risposta per indice, conservando una copia di stato della conversazione per undo; execute restituisce true anche se non rimuove nulla. */
export class RemoveThreadedCommentReplyUndoAction {
  private before: { replies: IReply[]; resolved: boolean } | undefined;
  constructor(
    private sheet: Worksheet,
    private at: ThreadLocation,
  ) {
    this.before = snapshotThread(sheet, at.row, at.col);
  }
  execute(index: number): boolean {
    this.sheet.threadedComments.get(this.at.row, this.at.col)?.remove(index);
    return true;
  }
  undo(): boolean {
    restoreThread(this.sheet, this.at.row, this.at.col, this.before);
    return true;
  }
}

/** Sostituisce una risposta per indice, conservando una copia di stato della conversazione per undo; execute restituisce true anche se la conversazione manca. */
export class UpdateThreadedCommentReplyUndoAction {
  private before: { replies: IReply[]; resolved: boolean } | undefined;
  constructor(
    private sheet: Worksheet,
    private at: ThreadLocation,
  ) {
    this.before = snapshotThread(sheet, at.row, at.col);
  }
  execute(index: number, reply?: Partial<IReply>): boolean {
    this.sheet.threadedComments
      .get(this.at.row, this.at.col)
      ?.set(index, reply ?? {});
    return true;
  }
  undo(): boolean {
    restoreThread(this.sheet, this.at.row, this.at.col, this.before);
    return true;
  }
}
