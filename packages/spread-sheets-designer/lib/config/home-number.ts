import type { IButtonGroup } from "../types.ts";
import { c, dir, dropdown } from "./builders.ts";

export const numberGroup: IButtonGroup = {
  label: "Number",
  indicator: "indicatorNumbers",
  thumbnailClass: "ribbon-thumbnail-numbers",
  thumbnailGroupId: "ribbon-thumbnail-numbers",
  commandGroup: {
    children: [
      dir("vertical", [
        dropdown("ribbonNumberFormat", [
          c("formatGeneral"),
          c("numberFormat"),
          c("currencyFormat"),
          c("accountingFormat"),
          c("shortDateFormat"),
          c("longDateformat"),
          c("timeFormat"),
          c("percentageFormat"),
          c("fractionFormat"),
          c("scientificFormat"),
          c("textFormat"),
          c("separator"),
          c("formatMore"),
        ]),
        {
          direction: "horizontal",
          className: "ribbon-format-quick-actions",
          children: [
            c("formatPercentage"),
            c("formatComma"),
            c("separator"),
            c("increaseDecimal"),
            c("decreaseDecimal"),
          ],
        },
      ]),
    ],
  },
};
