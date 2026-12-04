import type { JsonRecord } from '../serialization.ts';
import type { IContentBlock, IReply } from './types.ts';
import { blocksToText, cloneContentBlock } from './blocks.ts';
import { ThreadedComment } from './thread.ts';

/**
 * Read message blocks and timestamp from a legacy record.
 * @remarks Partial: a plain classic note's text is not converted into blocks; absent timestamp is null.
 */
export function fromSJSThreadedComment(commentData: JsonRecord): { message: IContentBlock[]; createdAt: Date | null } {
  const raw = commentData ?? {};
  return {
    // Serialized blocks are read permissively; cloning retains partial legacy shapes.
    message: Array.isArray(raw.message) ? (raw.message as IContentBlock[]).map(cloneContentBlock) : [],
    createdAt: legacyCreatedAt(raw),
  };
}

function legacyCreatedAt(raw: JsonRecord): Date | null {
  if (raw.createdAt instanceof Date) return raw.createdAt;
  if (raw.createdAt === undefined || raw.createdAt === null) return null;
  return new Date(String(raw.createdAt));
}

/**
 * Flatten the first reply into a classic comment record, optionally mapping its author id.
 * @remarks Partial: subsequent replies are omitted; without a context the original author id is retained.
 */
export function toSJSThreadedComment(comment: ThreadedComment | JsonRecord, context?: { idToUUIDMap?: Record<string, string> }): JsonRecord {
  const data = comment instanceof ThreadedComment ? comment.toJSON() : comment ?? {};
  const map = context?.idToUUIDMap ?? {};
  // The serialized reply array is consumed without normalizing its records.
  const replies = Array.isArray(data.replies) ? data.replies as JsonRecord[] : [];
  const firstReply = replies[0];
  const authorId = String(firstReply?.authorId ?? '');
  return {
    author: map[authorId] ?? authorId,
    createdAt: firstReply?.createdAt ?? null,
    // Serialized blocks retain their legacy shapes rather than being filtered.
    text: firstReply ? blocksToText((firstReply.message ?? []) as IContentBlock[]) : '',
    resolved: Boolean(data.resolved),
  };
}

/** Build a plain reply with cloned blocks, defaulting the missing author id to empty and timestamp to now. */
export function replyToIReply(reply: Partial<IReply> | IReply | undefined): IReply {
  return {
    message: (reply?.message ?? []).map(cloneContentBlock),
    createdAt: reply?.createdAt instanceof Date ? reply.createdAt : new Date(),
    authorId: String(reply?.authorId ?? ''),
  };
}

/** Flatten a reply into display text, including mention names and link labels. */
export function replyToCapabilityCommentText(reply: Partial<IReply> | IReply): string {
  return blocksToText((reply?.message ?? []));
}
