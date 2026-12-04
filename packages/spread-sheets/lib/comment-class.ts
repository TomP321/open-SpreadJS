import type { JsonRecord } from './serialization.ts';
import type { Worksheet } from './worksheet.ts';
import { Events } from './events.ts';
import { COMMENT_DEFAULTS } from './comment-defaults.ts';
import { installCommentMethods } from './comment-install-methods.ts';

/**
 * A classic single-text note attached to a worksheet cell, separate from a threaded conversation.
 * Use the sheet's comments manager to place it; changing stored text emits CommentChanged.
 * Appearance options are stored on the note; the current overlay uses only a subset of them.
 * @example
 * const note = sheet.comments.add(0, 0, 'Check this total');
 * note.text('Total checked');
 */
export class Comment {
  private content: string;
  private row = 0;
  private col = 0;
  private props: JsonRecord = {};
  private locationValue = { x: 9, y: -18 };
  private locationSet = false;
  private explicit = new Set<string>();
  private materialized = false;
  private authorId?: string;
  // TASK 137 (measured on the official trial): a comment that lives in a sheet's `comments`
  // collection reports its own property edits, e.g. `comment.text('d')` fires
  // `CommentChanged` with propertyName 'text'. The manager attaches the owner on `set`.
  private owner?: Worksheet;
  constructor(text = '') {
    this.content = text;
  }
  /** Internal: the sheet this comment is stored in (undefined once removed). */
  _setOwner(sheet: Worksheet | undefined): void { this.owner = sheet; }
  private prop(key: string, value?: unknown): unknown {
    if (value === undefined) return this.props[key] ?? COMMENT_DEFAULTS[key];
    this.props[key] = value;
    this.explicit.add(key);
    return this;
  }
  /** Read or replace note text; an attached note emits CommentChanged only when the text changes. */
  text(): string;
  text(value: string): this;
  text(value?: string, options?: JsonRecord): string | this {
    if (value === undefined) return this.content;
    const oldValue = this.content;
    this.content = value;
    // TASK 137 (measured on the official trial): setting the text of a stored comment fires
    // `CommentChanged` with propertyName 'text' (UI commit and API share this single source).
    // TASK 157 item 5: the `changeComment` command replay passes `viaCommand` so the host UI can
    // tell a command-driven write from a user commit (the trial records one undo entry per commit).
    if (this.owner && oldValue !== value)
      this.owner._emit(Events.CommentChanged, { sheet: this.owner, sheetName: this.owner.name(), comment: this, row: this.row, col: this.col, propertyName: 'text', newValue: value, oldValue, viaCommand: options?.viaCommand === true ? true : undefined });
    return this;
  }
  /** Zero-based worksheet row, assigned by the manager. */
  rowIndex(): number { return this.row; }
  /** Zero-based worksheet column, assigned by the manager. */
  colIndex(): number { return this.col; }
  /** Assign a new anonymous author identifier to this note. */
  assignId(): void {
    this.authorId = `{${(globalThis.crypto?.randomUUID?.() ?? 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx').toUpperCase()}}`;
  }
  /** Copy text, position and appearance without attaching the copy to a worksheet; object-valued props are shared. */
  clone(): Comment {
    const copy = new Comment(this.content);
    for (const [key, value] of Object.entries(this.props)) copy.props[key] = value;
    copy.explicit = new Set(this.explicit);
    copy.locationValue = { ...this.locationValue };
    copy.locationSet = this.locationSet;
    copy.materialized = this.materialized;
    copy._position(this.row, this.col);
    return copy;
  }
  _position(row: number, col: number): void { this.row = row; this.col = col; }
}

installCommentMethods(Comment.prototype);
