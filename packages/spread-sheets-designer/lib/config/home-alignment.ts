import type { IButtonGroup } from "../types.ts";
import { commandId, directionGroup, dropdown } from "./builders.ts";

export const alignmentGroup: IButtonGroup = {
  label: "Alignment",
  indicator: "indicatorAlignment",
  thumbnailClass: "ribbon-thumbnail-alignment",
  thumbnailGroupId: "ribbon-thumbnail-alignment",
  class: "rb-alignment",
  commandGroup: {
    children: [
      directionGroup("vertical", [
        directionGroup("horizontal", [
          commandId("topAlign"),
          commandId("middleAlign"),
          commandId("bottomAlign"),
          commandId("separator"),
          dropdown("orientationList", [
            commandId("angleCounterclockwise"),
            commandId("angleClockwise"),
            commandId("verticalText"),
            commandId("rotateTextUp"),
            commandId("rotateTextDown"),
            commandId("separator"),
            commandId("formatCellAlignment"),
          ]),
        ]),
        directionGroup("horizontal", [
          commandId("leftAlign"),
          commandId("centerAlign"),
          commandId("rightAlign"),
          commandId("separator"),
          commandId("decreaseIndent"),
          commandId("increaseIndent"),
        ]),
      ]),
      { type: "separator" },
      directionGroup("vertical", [
        directionGroup("horizontal", [commandId("wrapText")]),
        directionGroup("horizontal", [
          dropdown("mergeCenter", [
            commandId("mergeCenterButton"),
            commandId("mergeAcross"),
            commandId("mergeCells"),
            commandId("unMergeCells"),
          ]),
        ]),
      ]),
    ],
  },
};
