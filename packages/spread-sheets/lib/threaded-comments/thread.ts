import type { JsonRecord } from '../serialization.ts';
import type { IReply } from './types.ts';
import type { ThreadedCommentManager } from './manager.ts';
import { deserializeReply, serializeReply } from './reply-codec.ts';
import { newAuthorId } from './users.ts';
import { addReply, removeReply, setReply, resolveThread } from './reply-mutations.ts';

export class ThreadedComment {
  private replies: IReply[] = [];
  private resolvedValue = false;
  private rowValue = 0;
  private colValue = 0;
  _manager?: ThreadedCommentManager;

  /** Add a reply. Missing authorId/createdAt default to the current user and now. */
  add(reply?: Partial<IReply> | string): IReply | null {
    return addReply(this, reply);
  }

  /** Get all replies, or append the given replies and return the full list. */
  all(replies?: IReply[]): IReply[] {
    if (replies) for (const reply of replies) this.add(reply);
    return this.replies;
  }

  col(): number { return this.colValue; }
  row(): number { return this.rowValue; }
  _position(row: number, col: number): void { this.rowValue = row; this.colValue = col; }

  get(index: number): IReply | undefined {
    return this.replies[index];
  }

  remove(index: number): IReply | null {
    return removeReply(this, index);
  }

  resolved(): boolean;
  resolved(resolved: boolean): boolean;
  resolved(resolved?: boolean): boolean {
    return resolveThread(this, resolved);
  }

  /**
   * Re-assigns fresh author ids to the thread replies (trial exposes
   * `assignId()`; probe `tc:flow` shows it is a no-op for empty threads).
   */
  assignId(): void {
    for (const reply of this.replies) reply.authorId = newAuthorId();
  }

  set(index: number, reply: Partial<IReply>): void {
    setReply(this, index, reply);
  }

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
