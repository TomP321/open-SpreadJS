/**
 * Cell notes (legacy comments): text, geometry, styling, display mode and
 * serialisation. The comment manager owns one comment per cell.
 */
export { Comment } from './comment-class.ts';
export { CommentManager } from './comment-manager.ts';
export { Padding } from './comment-padding.ts';
export type { PaddingLike } from './comment-padding.ts';
export {
  CommentDeleteUndoAction,
  CommentPropertyUndoAction,
} from './comment-undo-actions.ts';
