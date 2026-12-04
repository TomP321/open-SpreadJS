import type { IButtonGroup } from "../types.ts";
import { c, dir, dropdown } from "./builders.ts";

export const editingGroup: IButtonGroup = {
  label: "Editing",
  thumbnailClass: "ribbon-thumbnail-editing",
  thumbnailGroupId: "ribbon-thumbnail-editing",
  commandGroup: {
    children: [
      dir("vertical", [
        dropdown("editingAutoSum", [
          // TASK 153 (menu label pair): the trial's first AutoSum-list row is "Sum" (both dropdowns).
          c("sum"),
          c("average"),
          c("countNumbers"),
          c("max"),
          c("min"),
        ]),
        dropdown("editingFillDown", [
          c("down"),
          c("right"),
          c("up"),
          c("left"),
          c("series"),
        ]),
        dropdown("clear", [
          c("clearAll"),
          c("clearFormat"),
          c("clearContent"),
          c("clearComments"),
        ]),
      ]),
      dropdown("editingSortFilter", [
        c("sortAZ"),
        c("sortZA"),
        c("customSortEditing"),
        c("setFilter"),
        c("clearFilter"),
        c("reapplyFilter"),
      ]),
      dropdown("editingFind", [
        c("find"),
        c("replace"),
        c("goto"),
        c("gotoSpecial"),
      ]),
    ],
  },
};
