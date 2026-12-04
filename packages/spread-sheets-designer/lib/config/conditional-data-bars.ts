import { c, dropdown, group } from "./builders.ts";

export const dataBarMenu = dropdown(
  "dataBar",
  [
    group("gradientFill", [
      "gradientFillBlueDataBar",
      "gradientFillGreenDataBar",
      "gradientFillRedDataBar",
      "gradientFillOrangeDataBar",
      "gradientFillLightBlueDataBar",
      "gradientFillPurpleDataBar",
    ]),
    group("solidFill", [
      "solidFillBlueDataBar",
      "solidFillGreenDataBar",
      "solidFillRedDataBar",
      "solidFillOrangeDataBar",
      "solidFillLightBlueDataBar",
      "solidFillPurpleDataBar",
    ]),
    c("separator"),
    c("moreDataBarRules"),
  ],
  { dropdownMaxWidth: 126 },
);
