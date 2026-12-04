import type { IButtonGroup } from "../types.ts";
import { c, dropdown } from "./builders.ts";

export const cellsGroup: IButtonGroup = {
  label: "Cells",
  thumbnailClass: "ribbon-thumbnail-cells",
  thumbnailGroupId: "ribbon-thumbnail-cells",
  commandGroup: {
    children: [
      dropdown("cellsInsert", [
        c("insertCells"),
        c("separator"),
        c("insertSheetRows"),
        c("insertSheetColumns"),
        c("separator"),
        c("insertSheet"),
      ]),
      dropdown("cellsDelete", [
        c("deleteCells"),
        c("separator"),
        c("deleteSheetRows"),
        c("deleteSheetColumns"),
        c("separator"),
        c("deleteSheet"),
      ]),
      dropdown("cellsFormat", [
        c("cellFormatRowHeight"),
        c("autoFitRowHeight"),
        c("defaultRowHeight"),
        c("separator"),
        c("cellFormatColumnWidth"),
        c("autoFitColumnWidth"),
        c("defaultColumnWidth"),
        c("separator"),
        c("hideRows"),
        c("hideColumns"),
        c("unHideRows"),
        c("unHideColumns"),
        c("separator"),
        c("headers"),
        c("separator"),
        c("cellFormatProtectSheet"),
        c("unProtectSheet"),
        c("lockCells"),
        c("unLockCells"),
      ]),
    ],
  },
};
