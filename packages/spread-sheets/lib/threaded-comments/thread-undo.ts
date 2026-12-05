import type { Worksheet } from '../worksheet.ts';
import type { IReply } from './types.ts';
import {
  snapshotThread,
  restoreThread,
  type ThreadLocation,
} from './undo-state.ts';
import type { JsonRecord } from '../serialization.ts';

/** Registra la conversazione precedente nella cella (indici a partire da 0), crea una conversazione e ripristina la copia di stato con undo. */
export class AddThreadedCommentUndoAction {
  private before: { replies: IReply[]; resolved: boolean } | undefined;
  constructor(
    private sheet: Worksheet,
    private at: ThreadLocation,
  ) {
    this.before = snapshotThread(sheet, at.row, at.col);
  }
  execute(): boolean {
    this.sheet.threadedComments.add(this.at.row, this.at.col);
    return true;
  }
  undo(): boolean {
    restoreThread(this.sheet, this.at.row, this.at.col, this.before);
    return true;
  }
}

/** Salva una copia di stato della conversazione prima dell'eliminazione per consentire a undo di ripristinare risposte e stato di risoluzione. */
export class RemoveThreadedCommentUndoAction {
  private before: { replies: IReply[]; resolved: boolean } | undefined;
  constructor(
    private sheet: Worksheet,
    private at: ThreadLocation,
  ) {
    this.before = snapshotThread(sheet, at.row, at.col);
  }
  execute(): boolean {
    this.sheet.threadedComments.remove(this.at.row, this.at.col);
    return true;
  }
  undo(): boolean {
    restoreThread(this.sheet, this.at.row, this.at.col, this.before);
    return true;
  }
}

/** Salva una copia di stato della conversazione prima di caricare il JSON sostitutivo; execute non fa nulla senza dati o senza una conversazione esistente. */
export class UpdateThreadedCommentUndoAction {
  private before: { replies: IReply[]; resolved: boolean } | undefined;
  constructor(
    private sheet: Worksheet,
    private at: ThreadLocation,
  ) {
    this.before = snapshotThread(sheet, at.row, at.col);
  }
  execute(_after?: JsonRecord): boolean {
    if (_after) {
      const thread = this.sheet.threadedComments.get(this.at.row, this.at.col);
      if (thread) thread.fromJSON(_after);
    }
    return true;
  }
  undo(): boolean {
    restoreThread(this.sheet, this.at.row, this.at.col, this.before);
    return true;
  }
  toJSON(): JsonRecord {
    return {
      row: this.at.row,
      col: this.at.col,
      before: this.before
        ? {
            replies: this.before.replies.map((r) => ({ ...r })),
            resolved: this.before.resolved,
          }
        : null,
    };
  }
}
