import type { Worksheet } from '../worksheet.ts';
import { UserManager } from '../user-manager.ts';
import { Events } from '../events.ts';
import type { Range } from '../primitives.ts';
import type { JsonRecord } from '../serialization.ts';
import type { IContentBlock, IReply } from './types.ts';
import { defaultCurrentUserId } from './users.ts';
import type { ThreadedComment } from './thread.ts';
import { addThread, clearThreads, removeThread, sortedThreads } from './collection.ts';
import { usedThreadRange, shiftThreads } from './geometry.ts';
import { serializeThreads, deserializeThreads } from './thread-codec.ts';
import { changingArgs, cellArgs, notifyMentions } from './events.ts';

export class ThreadedCommentManager {
  private threads = new Map<number, Map<number, ThreadedComment>>();
  private sheet?: Worksheet;

  constructor(sheet?: Worksheet) {
    this.sheet = sheet;
  }

  add(row: number, col: number, replies?: IReply[]): ThreadedComment | null {
    return addThread(this, row, col, replies);
  }

  all(): ThreadedComment[] {
    return sortedThreads(this);
  }

  clear(range?: Range): void {
    clearThreads(this, range);
  }

  get(row: number, col: number): ThreadedComment | undefined {
    return this.threads.get(row)?.get(col);
  }

  remove(row: number, col: number): ThreadedComment | undefined {
    return removeThread(this, row, col);
  }

  size(): number {
    let total = 0;
    for (const byCol of this.threads.values()) total += byCol.size;
    return total;
  }
  /** True when the manager holds at least one thread (trial exposes `hasComments`; see docs/STATUS.md for the trial ambiguity). */
  hasComments(): boolean {
    return this.threads.size > 0;
  }

  /** Bounding cells of all threads (trial probe `tc:usedrange-json`: `{}` when empty, else `{ minRow, minCol, maxRow, maxCol }`). */
  getUsedRange(): { minRow?: number; minCol?: number; maxRow?: number; maxCol?: number } {
    return usedThreadRange(this);
  }

  /** Serialize in the official row/col nested shape. */
  toJSON(): JsonRecord {
    return serializeThreads(this);
  }

  fromJSON(data: JsonRecord): void {
    deserializeThreads(this, data);
  }

  _shift(axis: 'row' | 'col', index: number, count: number, remove: boolean): void {
    shiftThreads(this, axis, index, count, remove);
  }

  _hasAny(): boolean {
    return this.size() > 0;
  }

  _currentUser(): string {
    return UserManager.current() ?? defaultCurrentUserId();
  }

  _invalidate(): void {
    this.sheet?._invalidate();
  }

  _changingArgs(thread: ThreadedComment, propertyName: string, replyIndex: number, newValue: unknown, oldValue: unknown): JsonRecord {
    return changingArgs(this, thread, propertyName, replyIndex, newValue, oldValue);
  }

  _cellArgs(row: number, col: number, thread: ThreadedComment | undefined, propertyName: string): JsonRecord {
    return cellArgs(this, row, col, thread, propertyName);
  }

  _fireChanging(args: JsonRecord): void {
    this.sheet?._emit(Events.ThreadedCommentChanging, args);
  }

  _fireChanged(args?: JsonRecord): void {
    if (args) this.sheet?._emit(Events.ThreadedCommentChanged, args);
    this._invalidate();
  }

  _notifyMentions(blocks: IContentBlock[], thread: ThreadedComment): void {
    notifyMentions(this, blocks, thread);
  }
}
