import type { JsonRecord } from '../serialization.ts';
import type { IContentBlock, IReply } from './types.ts';

export function serializeReply(reply: IReply): JsonRecord {
  return {
    createdAt:
      reply.createdAt instanceof Date
        ? reply.createdAt.toISOString()
        : String(reply.createdAt ?? ''),
    authorId: reply.authorId ?? '',
    message: (reply.message ?? []).map((block) => ({ ...block })),
  };
}

export function deserializeReply(raw: JsonRecord): IReply {
  const createdAt =
    raw.createdAt instanceof Date
      ? raw.createdAt
      : new Date(String(raw.createdAt ?? Date.now()));
  return {
    createdAt,
    authorId: String(raw.authorId ?? ''),
    // Stored blocks are copied without validating or dropping partial payloads.
    message:
      (raw.message as IContentBlock[] | undefined)?.map((block) => ({
        ...block,
      })) ?? [],
  };
}
