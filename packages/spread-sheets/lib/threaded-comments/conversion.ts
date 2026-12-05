import type { JsonRecord } from '../serialization.ts';
import type { IContentBlock, IReply } from './types.ts';
import { blocksToText, cloneContentBlock } from './blocks.ts';
import { ThreadedComment } from './thread.ts';

/**
 * Legge i blocchi del messaggio e il timestamp da un record legacy.
 * @param {JsonRecord} commentData - Record serializzato del commento.
 * @returns {{ message: IContentBlock[]; createdAt: Date | null }} - Blocchi clonati e data di creazione.
 * @remarks Parziale: il semplice testo di una nota classica non viene convertito in blocchi; un timestamp assente vale null.
 */
export function fromSJSThreadedComment(commentData: JsonRecord): {
  message: IContentBlock[];
  createdAt: Date | null;
} {
  const raw = commentData ?? {};
  return {
    // Serialized blocks are read permissively; cloning retains partial legacy shapes.
    message: Array.isArray(raw.message)
      ? (raw.message as IContentBlock[]).map(cloneContentBlock)
      : [],
    createdAt: legacyCreatedAt(raw),
  };
}

function legacyCreatedAt(raw: JsonRecord): Date | null {
  if (raw.createdAt instanceof Date) return raw.createdAt;
  if (raw.createdAt === undefined || raw.createdAt === null) return null;
  return new Date(String(raw.createdAt));
}

/**
 * Converte la prima risposta in un record di commento classico, associando facoltativamente l'ID dell'autore.
 * @param {ThreadedComment | JsonRecord} comment - Conversazione o record serializzato.
 * @param {{ idToUUIDMap?: Record<string, string> }} [context] - Mappa facoltativa degli identificativi degli autori.
 * @returns {JsonRecord} - Record con autore, data, testo e stato di risoluzione.
 * @remarks Parziale: le risposte successive vengono omesse; senza un contesto si conserva l'ID originale dell'autore.
 */
export function toSJSThreadedComment(
  comment: ThreadedComment | JsonRecord,
  context?: { idToUUIDMap?: Record<string, string> },
): JsonRecord {
  const data =
    comment instanceof ThreadedComment ? comment.toJSON() : (comment ?? {});
  const map = context?.idToUUIDMap ?? {};
  // The serialized reply array is consumed without normalizing its records.
  const replies = Array.isArray(data.replies)
    ? (data.replies as JsonRecord[])
    : [];
  const firstReply = replies[0];
  const authorId = String(firstReply?.authorId ?? '');
  return {
    author: map[authorId] ?? authorId,
    createdAt: firstReply?.createdAt ?? null,
    // Serialized blocks retain their legacy shapes rather than being filtered.
    text: firstReply
      ? blocksToText((firstReply.message ?? []) as IContentBlock[])
      : '',
    resolved: Boolean(data.resolved),
  };
}

/**
 * Costruisce un record di risposta con blocchi clonati, usando per l'ID autore mancante una stringa vuota e per il timestamp quello corrente.
 * @param {Partial<IReply> | IReply | undefined} reply - Risposta da normalizzare, anche parziale o assente.
 * @returns {IReply} - Record della risposta con campi valorizzati.
 */
export function replyToIReply(
  reply: Partial<IReply> | IReply | undefined,
): IReply {
  return {
    message: (reply?.message ?? []).map(cloneContentBlock),
    createdAt: reply?.createdAt instanceof Date ? reply.createdAt : new Date(),
    authorId: String(reply?.authorId ?? ''),
  };
}

/**
 * Converte una risposta in testo da visualizzare, includendo i nomi delle menzioni e le etichette dei link.
 * @param {Partial<IReply> | IReply} reply - Risposta da convertire, anche parziale.
 * @returns {string} - Testo del messaggio.
 */
export function replyToCapabilityCommentText(
  reply: Partial<IReply> | IReply,
): string {
  return blocksToText(reply?.message ?? []);
}
