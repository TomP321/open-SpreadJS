import { Comment } from './comment-class.ts';
import type { CommentManagerState } from './comment-manager-state.ts';

export const commentManagerRangeMethods = {
  /**
   * Bounding cell range of all comments (trial probe `comments:usedrange-json`):
   * `{}` when there is none, `{ minRow, minCol, maxRow, maxCol }` otherwise.
   */
  getUsedRange(): { minRow?: number; minCol?: number; maxRow?: number; maxCol?: number } {
    const out: { minRow?: number; minCol?: number; maxRow?: number; maxCol?: number } = {};
    let any = false;
    for (const [row, col] of this.store.entries()) {
      out.minRow = any ? Math.min(out.minRow!, row) : row;
      out.minCol = any ? Math.min(out.minCol!, col) : col;
      out.maxRow = any ? Math.max(out.maxRow!, row) : row;
      out.maxCol = any ? Math.max(out.maxCol!, col) : col;
      any = true;
    }
    return out;
  },
  /**
   * The comment whose on-screen box contains the given host-relative point,
   * or `null` (trial probe returned `null` for a point over no comment;
   * hit-testing needs the painted comment boxes, so without a view this is null).
   */
  hitTest(x: number, y: number): Comment | null {
    const hit = (this.sheet?._view() as { commentAtPoint?: (x: number, y: number) => Comment | null } | undefined)?.commentAtPoint;
    return hit ? hit(x, y) : null;
  },
  /** Detaches the manager from its sheet and drops all comments (trial exposes `dispose`). */
  dispose(): void {
    this.store.clear();
    this.sheet = undefined;
  }
} satisfies ThisType<CommentManagerState>;
