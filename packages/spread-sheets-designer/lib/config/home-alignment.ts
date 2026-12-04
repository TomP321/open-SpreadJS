import type { IButtonGroup } from "../types.ts";
import { c, dir, dropdown } from "./builders.ts";

export const alignmentGroup: IButtonGroup = {
  label: "Alignment",
  indicator: "indicatorAlignment",
  thumbnailClass: "ribbon-thumbnail-alignment",
  thumbnailGroupId: "ribbon-thumbnail-alignment",
  class: "rb-alignment",
  commandGroup: {
    children: [
      dir("vertical", [
        dir("horizontal", [
          c("topAlign"),
          c("middleAlign"),
          c("bottomAlign"),
          c("separator"),
          dropdown("orientationList", [
            c("angleCounterclockwise"),
            c("angleClockwise"),
            c("verticalText"),
            c("rotateTextUp"),
            c("rotateTextDown"),
            c("separator"),
            c("formatCellAlignment"),
          ]),
        ]),
        dir("horizontal", [
          c("leftAlign"),
          c("centerAlign"),
          c("rightAlign"),
          c("separator"),
          c("decreaseIndent"),
          c("increaseIndent"),
        ]),
      ]),
      { type: "separator" },
      dir("vertical", [
        dir("horizontal", [c("wrapText")]),
        dir("horizontal", [
          dropdown("mergeCenter", [
            c("mergeCenterButton"),
            c("mergeAcross"),
            c("mergeCells"),
            c("unMergeCells"),
          ]),
        ]),
      ]),
    ],
  },
};
