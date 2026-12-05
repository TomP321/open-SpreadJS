import type { JsonRecord } from '../serialization.ts';
import type { IReply } from './types.ts';
import type { ThreadedCommentManager } from './manager.ts';
import { deserializeReply, serializeReply } from './reply-codec.ts';
import { newAuthorId } from './users.ts';
import {
  addReply,
  removeReply,
  setReply,
  resolveThread,
} from './reply-mutations.ts';

/**
 * Conversazione di una cella con risposte ordinate e flag di risoluzione, indipendente dalle note classiche.
 * Ottieni un'istanza associata al foglio da worksheet.threadedComments; le modifiche delle risposte emettono quindi
 * eventi di modifica annullabili e possono inviare notifiche agli utenti menzionati.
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

  /** Aggiunge una risposta; in assenza di autore/data usa l'utente del manager (ID vuoto se non associata) e l'istante corrente. Restituisce null in caso di annullamento. */
  add(reply?: Partial<IReply> | string): IReply | null {
    return addReply(this, reply);
  }

  /** Restituisce l'array live delle risposte, aggiungendo prima quelle eventualmente fornite. Usa add/set/remove per gli eventi di modifica. */
  all(replies?: IReply[]): IReply[] {
    if (replies) for (const reply of replies) this.add(reply);
    return this.replies;
  }

  /** Colonna del foglio di questa conversazione, con indice a partire da 0. */
  col(): number {
    return this.colValue;
  }
  /** Riga del foglio di questa conversazione, con indice a partire da 0. */
  row(): number {
    return this.rowValue;
  }
  _position(row: number, col: number): void {
    this.rowValue = row;
    this.colValue = col;
  }

  /** Legge una risposta dalla posizione a partire da 0; undefined fuori dall'elenco. */
  get(index: number): IReply | undefined {
    return this.replies[index];
  }

  /** Rimuove una risposta per indice a partire da 0; null se assente o se l'operazione viene annullata. */
  remove(index: number): IReply | null {
    return removeReply(this, index);
  }

  /** Legge o modifica lo stato di risoluzione; in caso di annullamento restituisce lo stato invariato. Le risposte restano modificabili. */
  resolved(): boolean;
  resolved(resolved: boolean): boolean;
  resolved(resolved?: boolean): boolean {
    return resolveThread(this, resolved);
  }

  /** Sostituisce l'ID autore di ogni risposta con un nuovo identificativo; le conversazioni vuote restano invariate. */
  assignId(): void {
    for (const reply of this.replies) reply.authorId = newAuthorId();
  }

  /** Sostituisce una risposta per indice a partire da 0; un messaggio assente diventa vuoto, mentre autore e data assenti vengono mantenuti. L'annullamento la lascia invariata. */
  set(index: number, reply: Partial<IReply>): void {
    setReply(this, index, reply);
  }

  /** Copia i record e i blocchi delle risposte, mantenendo posizione della cella e manager; le date sono condivise. */
  clone(): ThreadedComment {
    const copy = new ThreadedComment();
    copy.replies = this.replies.map((reply) => ({
      ...reply,
      message: reply.message.map((block) => ({ ...block })),
    }));
    copy.resolvedValue = this.resolvedValue;
    copy.rowValue = this.rowValue;
    copy.colValue = this.colValue;
    copy._manager = this._manager;
    return copy;
  }

  toJSON(): JsonRecord {
    return {
      replies: this.replies.map(serializeReply),
      resolved: this.resolvedValue,
    };
  }

  /** Sostituisce le risposte e lo stato di risoluzione senza emettere eventi di modifica. */
  fromJSON(data: JsonRecord): void {
    // The reply decoder accepts the stored record shape without additional validation.
    this.replies = ((data.replies as JsonRecord[] | undefined) ?? []).map(
      deserializeReply,
    );
    this.resolvedValue = Boolean(data.resolved);
  }

  /** Replace backing data without events (manager load path). */
  _load(replies: IReply[], resolved: boolean): void {
    this.replies = replies;
    this.resolvedValue = resolved;
  }
}
