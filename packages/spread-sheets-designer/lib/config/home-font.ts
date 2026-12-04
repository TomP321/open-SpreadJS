import type { IButtonGroup } from "../types.ts";
import { c, dir, dropdown } from "./builders.ts";

export const fontGroup: IButtonGroup = {
  label: "Font",
  indicator: "indicatorFonts",
  thumbnailClass: "ribbon-thumbnail-fonts",
  thumbnailGroupId: "ribbon-thumbnail-fonts",
  commandGroup: {
    children: [
      dir("vertical", [
        {
          direction: "horizontal",
          className: "gc-designer-font-row",
          children: [
            c("fontFamily"),
            c("fontSize"),
            c("increaseFontsize"),
            c("decreaseFontsize"),
          ],
        },
        {
          direction: "horizontal",
          className: "gc-designer-font-row",
          children: [
            c("fontWeight"),
            c("fontItalic"),
            c("fontUnderline"),
            c("fontDoubleUnderline"),
            c("separator"),
            dropdown("border", [
              c("bottomBorder"),
              c("topBorder"),
              c("leftBorder"),
              c("rightBorder"),
              c("separator"),
              c("noBorder"),
              c("allBorder"),
              c("outsideBorder"),
              c("thickBoxBorder"),
              c("separator"),
              c("bottomDoubleBorder"),
              c("thickBottomBorder"),
              c("topBottomBorder"),
              c("topThickBottomBorder"),
              c("topDoubleBottomBorder"),
              c("moreBorder"),
            ]),
            c("separator"),
            c("backColor"),
            c("foreColor"),
          ],
        },
      ]),
    ],
  },
};
