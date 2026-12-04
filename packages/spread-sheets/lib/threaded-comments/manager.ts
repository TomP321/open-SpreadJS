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

/**
 * Worksheet collection of threaded conversations, keyed by zero-based row and column.
 * Use worksheet.threadedComments so reply events and mention notifications reach the sheet.
 * @example
 * const thread = sheet.threadedComments.add(0, 1);
 * thread?.add('Check formula');
 */
export class ThreadedCommentManager {
  private threads = new Map<number, Map<number, ThreadedComment>>();
  private sheet?: Worksheet;

  constructor(sheet?: Worksheet) {
    this.sheet = sheet;
  }

  /** Create a conversation or reuse the existing one at the cell, appending any supplied replies. */
  add(row: number, col: number, replies?: IReply[]): ThreadedComment | null {
    return addThread(this, row, col, replies);
  }

  /** Return threads in row-major order, each as its live instance. */
  all(): ThreadedComment[] {
    return sortedThreads(this);
  }

  /** Clear all threads, or only those inside a range; only range removal emits per-cell change events. */
  clear(range?: Range): void {
    clearThreads(this, range);
  }

  /** Return the conversation at a cell, or undefined when absent. */
  get(row: number, col: number): ThreadedComment | undefined {
    return this.threads.get(row)?.get(col);
  }

  /** Remove and return a thread when present, emitting ThreadedCommentChanged on an attached sheet. */
  remove(row: number, col: number): ThreadedComment | undefined {
    return removeThread(this, row, col);
  }

  size(): number {
    let total = 0;
    for (const byCol of this.threads.values()) total += byCol.size;
    return total;
  }
  /** Whether at least one cell has a thread, even if it has no replies. */
  hasComments(): boolean {
    return this.threads.size > 0;
  }

  /** Inclusive zero-based bounds of all thread cells, or an empty object if none exist. */
  getUsedRange(): { minRow?: number; minCol?: number; maxRow?: number; maxCol?: number } {
    return usedThreadRange(this);
  }

  /** Serialize threads into a nested record keyed first by row, then column. */
  toJSON(): JsonRecord {
    return serializeThreads(this);
  }

  /** Replace all threads from the nested row/column record, without emitting individual change events. */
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
