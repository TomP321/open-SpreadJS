import type { Worksheet } from '../worksheet.ts';
import { UserManager } from '../user-manager.ts';
import { Events } from '../events.ts';
import type { Range } from '../primitives.ts';
import type { JsonRecord } from '../serialization.ts';
import type { IContentBlock, IReply } from './types.ts';
import { defaultCurrentUserId } from './users.ts';
import type { ThreadedComment } from './thread.ts';
import {
  addThread,
  clearThreads,
  removeThread,
  sortedThreads,
} from './collection.ts';
import { usedThreadRange, shiftThreads } from './geometry.ts';
import { serializeThreads, deserializeThreads } from './thread-codec.ts';
import { changingArgs, cellArgs, notifyMentions } from './events.ts';

/**
 * Raccolta di conversazioni del foglio, indicizzate per riga e colonna a partire da 0.
 * Usa worksheet.threadedComments affinché gli eventi delle risposte e le notifiche delle menzioni raggiungano il foglio.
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

  /** Crea una conversazione o riusa quella già presente nella cella, aggiungendo le eventuali risposte fornite. */
  add(row: number, col: number, replies?: IReply[]): ThreadedComment | null {
    return addThread(this, row, col, replies);
  }

  /** Restituisce le conversazioni in ordine per riga e poi per colonna, ciascuna come istanza live. */
  all(): ThreadedComment[] {
    return sortedThreads(this);
  }

  /** Cancella tutte le conversazioni o solo quelle nell'intervallo; solo la rimozione per intervallo emette eventi di modifica per cella. */
  clear(range?: Range): void {
    clearThreads(this, range);
  }

  /** Restituisce la conversazione nella cella, oppure undefined se assente. */
  get(row: number, col: number): ThreadedComment | undefined {
    return this.threads.get(row)?.get(col);
  }

  /** Rimuove e restituisce una conversazione se presente, emettendo ThreadedCommentChanged sul foglio associato. */
  remove(row: number, col: number): ThreadedComment | undefined {
    return removeThread(this, row, col);
  }

  size(): number {
    let total = 0;
    for (const byCol of this.threads.values()) total += byCol.size;
    return total;
  }
  /** Indica se almeno una cella contiene una conversazione, anche se priva di risposte. */
  hasComments(): boolean {
    return this.threads.size > 0;
  }

  /** Estremi inclusivi a partire da 0 di tutte le celle con conversazioni, oppure un oggetto vuoto se non ce ne sono. */
  getUsedRange(): {
    minRow?: number;
    minCol?: number;
    maxRow?: number;
    maxCol?: number;
  } {
    return usedThreadRange(this);
  }

  /** Serializza le conversazioni in un record annidato indicizzato prima per riga, poi per colonna. */
  toJSON(): JsonRecord {
    return serializeThreads(this);
  }

  /** Sostituisce tutte le conversazioni dal record annidato di righe e colonne, senza emettere singoli eventi di modifica. */
  fromJSON(data: JsonRecord): void {
    deserializeThreads(this, data);
  }

  _shift(
    axis: 'row' | 'col',
    index: number,
    count: number,
    remove: boolean,
  ): void {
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

  _changingArgs(
    thread: ThreadedComment,
    propertyName: string,
    replyIndex: number,
    newValue: unknown,
    oldValue: unknown,
  ): JsonRecord {
    return changingArgs(
      this,
      thread,
      propertyName,
      replyIndex,
      newValue,
      oldValue,
    );
  }

  _cellArgs(
    row: number,
    col: number,
    thread: ThreadedComment | undefined,
    propertyName: string,
  ): JsonRecord {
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
