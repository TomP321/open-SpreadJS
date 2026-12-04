import type { JsonRecord } from '../serialization.ts';
import type { IContentBlock } from './types.ts';
import { cloneContentBlock } from './blocks.ts';
import { newAuthorId } from './users.ts';
import { deserializeReply, serializeReply } from './reply-codec.ts';

/**
 * A threaded-comment reply object (trial exposes a `Reply` class with
 * assignId/clone/fromJSON/toJSON; probe `tc:reply-shape` shows the reply
 * instances carry `authorId`, `createdAt` and `message`).
 */
export class Reply {
  message: IContentBlock[] = [];
  createdAt: Date = new Date();
  authorId = '';

  /** (Re-)assigns the author id, optionally to a given id. */
  assignId(id?: string): void {
    this.authorId = typeof id === 'string' && id ? id : newAuthorId();
  }

  clone(): Reply {
    const copy = new Reply();
    copy.message = this.message.map((block) => cloneContentBlock(block));
    copy.createdAt = this.createdAt;
    copy.authorId = this.authorId;
    return copy;
  }

  fromJSON(data: JsonRecord): void {
    const parsed = deserializeReply(data);
    this.message = parsed.message;
    this.createdAt = parsed.createdAt;
    this.authorId = parsed.authorId;
  }

  toJSON(): JsonRecord {
    return serializeReply(this);
  }
}
