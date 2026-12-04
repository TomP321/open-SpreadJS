import type { JsonRecord } from '../serialization.ts';
import type { IContentBlock, IReply } from './types.ts';
import { blocksToText, cloneContentBlock } from './blocks.ts';
import { ThreadedComment } from './thread.ts';

/**
 * Converts classic (SJS note) comment data into the threaded reply shape
 * (trial probe `tc:conv`: converting a classic note yields `{message:[], createdAt:null}` -
 * the note text is not part of the threaded blocks in the trial).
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
 * Converts a threaded comment (instance or serialized data) back toward the
 * classic record shape using a legacy-user id map (`context.idToUUIDMap`),
 * mirroring the purpose of the trial helper (the trial throws without a
 * context; ours degrades to an empty map).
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

/** Normalizes any reply-like value into a plain `IReply` (trial helper exposed on the namespace). */
export function replyToIReply(reply: Partial<IReply> | IReply | undefined): IReply {
  return {
    message: (reply?.message ?? []).map(cloneContentBlock),
    createdAt: reply?.createdAt instanceof Date ? reply.createdAt : new Date(),
    authorId: String(reply?.authorId ?? ''),
  };
}

/** The visible text of a reply (trial helper name; used for legacy comment bridging). */
export function replyToCapabilityCommentText(reply: Partial<IReply> | IReply): string {
  return blocksToText((reply?.message ?? []));
}
