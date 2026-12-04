import type { Worksheet } from './contract-types.ts';
import type { GC } from '@mescius/spread-sheets';

/* ------------------------------------------------------ comment internals --- */

/** Legacy comment position accessors our core implements (the contract `Comment` lists none). */
export interface CommentPosition { rowIndex(): number; colIndex(): number }

export function legacyCommentsOf(sheet: Worksheet): Array<GC.Spread.Sheets.Comments.Comment & CommentPosition> {
  return sheet.comments.all() as Array<GC.Spread.Sheets.Comments.Comment & CommentPosition>;
}
