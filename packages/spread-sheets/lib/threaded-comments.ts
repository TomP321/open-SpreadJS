/**
 * Threaded comments: one thread per cell, each thread holding ordered replies.
 * Reply bodies are content blocks (text / mention / link). The manager owns the
 * per-sheet threads and serialises them in the official `threadedComments`
 * shape: { "<row>": { "<col>": { replies: [...], resolved: boolean } } }.
 */
export {
  ContentType,
  ThreadedCommentFilterType,
} from './threaded-comments/types.ts';
export type {
  ITextBlock,
  IMentionBlock,
  ILinkBlock,
  IContentBlock,
  IReply,
} from './threaded-comments/types.ts';
export {
  blocksToText,
  textToBlocks,
  cloneContentBlock,
} from './threaded-comments/blocks.ts';
export {
  _cacheUser,
  resolveCachedUser,
  userColor,
  defaultCurrentUserId,
} from './threaded-comments/users.ts';
export { Reply } from './threaded-comments/reply.ts';
export {
  fromSJSThreadedComment,
  toSJSThreadedComment,
  replyToIReply,
  replyToCapabilityCommentText,
} from './threaded-comments/conversion.ts';
export { ThreadedComment } from './threaded-comments/thread.ts';
export { ThreadedCommentManager } from './threaded-comments/manager.ts';
export {
  AddThreadedCommentUndoAction,
  RemoveThreadedCommentUndoAction,
  UpdateThreadedCommentUndoAction,
} from './threaded-comments/thread-undo.ts';
export {
  AddThreadedCommentReplyUndoAction,
  RemoveThreadedCommentReplyUndoAction,
  UpdateThreadedCommentReplyUndoAction,
} from './threaded-comments/reply-undo.ts';
export {
  NavigateNextThreadedCommentAction,
  NavigatePreviousThreadedCommentAction,
} from './threaded-comments/navigation.ts';
