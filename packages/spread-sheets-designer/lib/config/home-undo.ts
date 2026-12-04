import type { IButtonGroup } from "../types.ts";
import { c, dir } from "./builders.ts";

export const undoGroup: IButtonGroup = {
  label: "Undo",
  thumbnailClass: "ribbon-thumbnail-undoredo",
  thumbnailGroupId: "ribbon-thumbnail-undoredo",
  commandGroup: {
    children: [
      {
        direction: "vertical",
        className: "gc-designer-ribbon-undo-redo-btn",
        children: [c("undo"), c("redo")],
      },
      dir("vertical", [c("undoList"), c("redoList")]),
    ],
  },
};
