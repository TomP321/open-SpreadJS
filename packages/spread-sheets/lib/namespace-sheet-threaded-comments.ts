import { ThreadedCommentPanel } from './features/threaded-comment-panel.ts';
import {
  ContentType,
  ThreadedComment,
  ThreadedCommentFilterType,
  ThreadedCommentManager,
  Reply,
  AddThreadedCommentUndoAction,
  AddThreadedCommentReplyUndoAction,
  NavigateNextThreadedCommentAction,
  NavigatePreviousThreadedCommentAction,
  RemoveThreadedCommentUndoAction,
  RemoveThreadedCommentReplyUndoAction,
  UpdateThreadedCommentUndoAction,
  UpdateThreadedCommentReplyUndoAction,
  cloneContentBlock,
  fromSJSThreadedComment,
  replyToCapabilityCommentText,
  replyToIReply,
  toSJSThreadedComment,
} from './threaded-comments.ts';

export function sheetThreadedComments() {
  return {
    ThreadedComments: {
      ContentType,
      ThreadedComment,
      ThreadedCommentFilterType,
      ThreadedCommentManager,
      Reply,
      AddThreadedCommentUndoAction,
      AddThreadedCommentReplyUndoAction,
      RemoveThreadedCommentUndoAction,
      RemoveThreadedCommentReplyUndoAction,
      UpdateThreadedCommentUndoAction,
      UpdateThreadedCommentReplyUndoAction,
      NavigateNextThreadedCommentAction,
      NavigatePreviousThreadedCommentAction,
      cloneContentBlock,
      fromSJSThreadedComment,
      replyToCapabilityCommentText,
      replyToIReply,
      toSJSThreadedComment,
      ThreadedCommentPanel,
    },
  };
}
