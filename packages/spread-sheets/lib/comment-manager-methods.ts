import { commentManagerRangeMethods } from './comment-manager-range.ts';
import { commentManagerJsonMethods } from './comment-manager-json.ts';
import type { JsonRecord } from './serialization.ts';
import type { Comment } from './comment-class.ts';
import type { Style } from './primitives.ts';

declare module './comment-manager.ts' {
  interface CommentManager {
    /**
     * Bounding cell range of all comments (trial probe `comments:usedrange-json`):
     * `{}` when there is none, `{ minRow, minCol, maxRow, maxCol }` otherwise.
     */
    getUsedRange(): {
      minRow?: number;
      minCol?: number;
      maxRow?: number;
      maxCol?: number;
    };
    /**
     * The comment whose on-screen box contains the given host-relative point,
     * or `null` (trial probe returned `null` for a point over no comment;
     * hit-testing needs the painted comment boxes, so without a view this is null).
     */
    hitTest(x: number, y: number): Comment | null;
    /** Detaches the manager from its sheet and drops all comments (trial exposes `dispose`). */
    dispose(): void;
    /** Serialize into the official nested sheet `c` shape (UI-materialized comments). */
    _toSheetJSON(): JsonRecord;
    /** Merge official `c` records into (or over) the comments loaded from `comments`. */
    _fromSheetJSON(data: JsonRecord): void;
    _styleLike(comment: Comment): Style;
  }
}
/** Install extracted methods once, in their original order with class descriptors. */
export function installCommentManagerMethods(prototype: object): void {
  for (const methods of [
    commentManagerRangeMethods,
    commentManagerJsonMethods,
  ]) {
    const descriptors = Object.getOwnPropertyDescriptors(methods);
    for (const descriptor of Object.values(descriptors))
      descriptor.enumerable = false;
    Object.defineProperties(prototype, descriptors);
  }
}
