import type { IButtonGroup } from "../types.ts";
import { c, g } from "./builders.ts";

export const reviewGroups: IButtonGroup[] = [
  g("Threaded Comments", "ribbon-thumbnail-threaded-comments", {
    commands: [
      c("NewThreadedComment"),
      c("DeleteThreadedComment"),
      c("PreviousThreadedComment"),
      c("NextThreadedComment"),
      c("ShowThreadedComments"),
    ],
  }),
];
