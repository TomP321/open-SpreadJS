import type { JsonRecord } from './serialization.ts';
import { Style } from './primitives.ts';
import { Comment } from './comment-class.ts';
import type { CommentManagerState } from './comment-manager-state.ts';

export const commentManagerJsonMethods = {
  /** Serialize into the official nested sheet `c` shape (UI-materialized comments). */
  _toSheetJSON(): JsonRecord {
    const result: Record<string, JsonRecord> = {};
    for (const comment of this.all()) {
      if (!comment._isMaterialized()) continue;
      const byRow =
        result[String(comment.rowIndex())] ??
        (result[String(comment.rowIndex())] = {});
      byRow[String(comment.colIndex())] = comment._toSheetRecord();
    }
    return result;
  },
  /** Merge official `c` records into (or over) the comments loaded from `comments`. */
  _fromSheetJSON(data: JsonRecord): void {
    for (const [rowKey, byCol] of Object.entries(data ?? {})) {
      // The serialized c map contains nested row and column records.
      for (const [colKey, raw] of Object.entries((byCol as JsonRecord) ?? {})) {
        // Sheet record decoding handles the open serialized payload.
        const commentRecord = raw as JsonRecord;
        const row = Number(rowKey),
          col = Number(colKey);
        const existing = this.get(row, col);
        if (existing) existing._fromSheetRecord(commentRecord);
        else {
          const comment = new Comment();
          comment._fromSheetRecord(commentRecord);
          this.set(row, col, comment);
        }
      }
    }
  },
  _styleLike(comment: Comment): Style {
    return Object.assign(new Style(), {
      // Legacy property accessors return unknown even for these string-valued colors.
      backColor: comment.backColor() as string,
      // Keep the stored foreground value without coercing it.
      foreColor: comment.foreColor() as string,
      font: comment._font(),
    });
  },
} satisfies ThisType<CommentManagerState>;
