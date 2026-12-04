import type { IButtonGroup } from "../types.ts";
import { commandId, buttonGroup } from "./builders.ts";

export const reviewGroups: IButtonGroup[] = [
  buttonGroup("Threaded Comments", "ribbon-thumbnail-threaded-comments", {
    commands: [
      commandId("NewThreadedComment"),
      commandId("DeleteThreadedComment"),
      commandId("PreviousThreadedComment"),
      commandId("NextThreadedComment"),
      commandId("ShowThreadedComments"),
    ],
  }),
];
