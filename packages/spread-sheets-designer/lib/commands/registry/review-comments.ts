import type { Spec } from "./spec.ts";
import { rc } from "./resources.ts";

export const createReviewCommentsSpecs = (): Record<string, Spec> => ({
  NewThreadedComment: {
    text: rc("NewThreadedCommentText"),
    title: rc("NewThreadedComment"),
    iconClass: "ribbon-button-review-newThreadedComment",
    bigButton: true,
    maxWidth: 50,
  },
  DeleteThreadedComment: {
    text: rc("DeleteThreadedCommentText"),
    title: rc("DeleteThreadedComment"),
    iconClass: "ribbon-button-review-deleteThreadedComment",
    bigButton: true,
    maxWidth: 50,
  },
  PreviousThreadedComment: {
    text: rc("PreviousThreadedCommentText"),
    title: rc("PreviousThreadedComment"),
    iconClass: "ribbon-button-review-previousThreadedComment",
    bigButton: true,
    maxWidth: 50,
  },
  NextThreadedComment: {
    text: rc("NextThreadedCommentText"),
    title: rc("NextThreadedComment"),
    iconClass: "ribbon-button-review-nextThreadedComment",
    bigButton: true,
    maxWidth: 50,
  },
  ShowThreadedComments: {
    text: rc("ShowThreadedCommentsText"),
    title: rc("ShowThreadedComments"),
    iconClass: "ribbon-button-review-showThreadedComments",
    bigButton: true,
    maxWidth: 50,
  },
});
