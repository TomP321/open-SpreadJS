import type { IButtonGroup } from "../types.ts";
import { commandId, directionGroup, dropdown } from "./builders.ts";

export const fontGroup: IButtonGroup = {
  label: "Font",
  indicator: "indicatorFonts",
  thumbnailClass: "ribbon-thumbnail-fonts",
  thumbnailGroupId: "ribbon-thumbnail-fonts",
  commandGroup: {
    children: [
      directionGroup("vertical", [
        {
          direction: "horizontal",
          className: "gc-designer-font-row",
          children: [
            commandId("fontFamily"),
            commandId("fontSize"),
            commandId("increaseFontsize"),
            commandId("decreaseFontsize"),
          ],
        },
        {
          direction: "horizontal",
          className: "gc-designer-font-row",
          children: [
            commandId("fontWeight"),
            commandId("fontItalic"),
            commandId("fontUnderline"),
            commandId("fontDoubleUnderline"),
            commandId("separator"),
            dropdown("border", [
              commandId("bottomBorder"),
              commandId("topBorder"),
              commandId("leftBorder"),
              commandId("rightBorder"),
              commandId("separator"),
              commandId("noBorder"),
              commandId("allBorder"),
              commandId("outsideBorder"),
              commandId("thickBoxBorder"),
              commandId("separator"),
              commandId("bottomDoubleBorder"),
              commandId("thickBottomBorder"),
              commandId("topBottomBorder"),
              commandId("topThickBottomBorder"),
              commandId("topDoubleBottomBorder"),
              commandId("moreBorder"),
            ]),
            commandId("separator"),
            commandId("backColor"),
            commandId("foreColor"),
          ],
        },
      ]),
    ],
  },
};
