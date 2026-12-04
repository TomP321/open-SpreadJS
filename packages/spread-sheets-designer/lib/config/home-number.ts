import type { IButtonGroup } from "../types.ts";
import { commandId, directionGroup, dropdown } from "./builders.ts";

export const numberGroup: IButtonGroup = {
  label: "Number",
  indicator: "indicatorNumbers",
  thumbnailClass: "ribbon-thumbnail-numbers",
  thumbnailGroupId: "ribbon-thumbnail-numbers",
  commandGroup: {
    children: [
      directionGroup("vertical", [
        dropdown("ribbonNumberFormat", [
          commandId("formatGeneral"),
          commandId("numberFormat"),
          commandId("currencyFormat"),
          commandId("accountingFormat"),
          commandId("shortDateFormat"),
          commandId("longDateformat"),
          commandId("timeFormat"),
          commandId("percentageFormat"),
          commandId("fractionFormat"),
          commandId("scientificFormat"),
          commandId("textFormat"),
          commandId("separator"),
          commandId("formatMore"),
        ]),
        {
          direction: "horizontal",
          className: "ribbon-format-quick-actions",
          children: [
            commandId("formatPercentage"),
            commandId("formatComma"),
            commandId("separator"),
            commandId("increaseDecimal"),
            commandId("decreaseDecimal"),
          ],
        },
      ]),
    ],
  },
};
