import type { JsonRecord } from './serialization.ts';
import type { Worksheet } from './worksheet.ts';
import { Events } from './events.ts';
import { COMMENT_DEFAULTS } from './comment-defaults.ts';
import { installCommentMethods } from './comment-install-methods.ts';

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
  rowIndex(): number { return this.row; }
  colIndex(): number { return this.col; }
  /** Clone of the comment including its stored properties and cell position (trial `Comment.prototype.clone`). */
  /**
   * Assigns a stable anonymous author id used when bridging the note into
   * threaded comments (trial exposes `assignId` on `Comment.prototype`).
   */
  assignId(): void {
    this.authorId = `{${(globalThis.crypto?.randomUUID?.() ?? 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx').toUpperCase()}}`;
  }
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
