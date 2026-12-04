import type { JsonRecord } from '../serialization.ts';
import type { IReply } from './types.ts';
import type { ThreadedCommentManager } from './manager.ts';
import { deserializeReply, serializeReply } from './reply-codec.ts';
import { newAuthorId } from './users.ts';
import { addReply, removeReply, setReply, resolveThread } from './reply-mutations.ts';

/**
 * A cell conversation containing ordered replies and a resolved flag, independent of classic notes.
 * Obtain a sheet-owned instance from worksheet.threadedComments; reply mutations then emit
 * cancellable change events and may notify mentioned users.
 * @example
 * const thread = sheet.threadedComments.add(1, 0);
 * thread?.add('Please review');
 */
export class ThreadedComment {
  private replies: IReply[] = [];
  private resolvedValue = false;
  private rowValue = 0;
  private colValue = 0;
  _manager?: ThreadedCommentManager;

  /** Append a reply; absent author/time default to the manager user (empty id if detached) and now. Returns null on cancellation. */
  add(reply?: Partial<IReply> | string): IReply | null {
    return addReply(this, reply);
  }

  /** Return the live reply array, optionally appending replies first. Use add/set/remove for change events. */
  all(replies?: IReply[]): IReply[] {
    if (replies) for (const reply of replies) this.add(reply);
    return this.replies;
  }

  /** Zero-based worksheet column of this thread. */
  col(): number { return this.colValue; }
  /** Zero-based worksheet row of this thread. */
  row(): number { return this.rowValue; }
  _position(row: number, col: number): void { this.rowValue = row; this.colValue = col; }

  /** Read a reply by its zero-based position; undefined outside the list. */
  get(index: number): IReply | undefined {
    return this.replies[index];
  }

  /** Remove a reply by zero-based index; null if absent or cancelled. */
  remove(index: number): IReply | null {
    return removeReply(this, index);
  }

  /** Get or change resolved state; a cancelled change returns the unchanged state. Replies remain editable. */
  resolved(): boolean;
  resolved(resolved: boolean): boolean;
  resolved(resolved?: boolean): boolean {
    return resolveThread(this, resolved);
  }

  /** Replace each reply's author id with a fresh identifier; empty threads are unchanged. */
  assignId(): void {
    for (const reply of this.replies) reply.authorId = newAuthorId();
  }

  /** Replace a reply at a zero-based index; absent message becomes empty, while absent author and date are preserved. Cancellation leaves it unchanged. */
  set(index: number, reply: Partial<IReply>): void {
    setReply(this, index, reply);
  }

  /** Copy reply records and blocks, retaining cell position and manager; dates are shared. */
  clone(): ThreadedComment {
    const copy = new ThreadedComment();
    copy.replies = this.replies.map((reply) => ({ ...reply, message: reply.message.map((block) => ({ ...block })) }));
    copy.resolvedValue = this.resolvedValue;
    copy.rowValue = this.rowValue;
    copy.colValue = this.colValue;
    copy._manager = this._manager;
    return copy;
  }

  toJSON(): JsonRecord {
    return { replies: this.replies.map(serializeReply), resolved: this.resolvedValue };
  }

  /** Replace reply and resolved data without emitting change events. */
  fromJSON(data: JsonRecord): void {
    // The reply decoder accepts the stored record shape without additional validation.
    this.replies = ((data.replies as JsonRecord[] | undefined) ?? []).map(deserializeReply);
    this.resolvedValue = Boolean(data.resolved);
  }

  /** Replace backing data without events (manager load path). */
  _load(replies: IReply[], resolved: boolean): void {
    this.replies = replies;
    this.resolvedValue = resolved;
  }
}
