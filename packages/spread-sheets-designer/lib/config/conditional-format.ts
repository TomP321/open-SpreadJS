import { c, dropdown } from "./builders.ts";
import { dataBarMenu } from "./conditional-data-bars.ts";
import { colorScaleMenu } from "./conditional-color-scales.ts";
import { iconSetMenu } from "./conditional-icon-sets.ts";

export const conditionalFormatMenu = dropdown(
  "conditionFormat",
  [
    dropdown("highlightCellsRules", [
      c("highlightCellsRulesGreaterThan"),
      c("highlightCellsRulesLessThan"),
      c("highlightCellsRulesBetween"),
      c("highlightCellsRulesEqualTo"),
      c("highlightCellsRulesContains"),
      c("highlightCellsRulesDateOccurring"),
      c("highlightCellsRulesDuplicateValues"),
      c("separator"),
      c("highlightCellsMoreRules"),
    ]),
    dropdown("topBottomRules", [
      c("topBottomRulesTop10"),
      c("topBottomRulesTop10Percent"),
      c("topBottomRulesBottom10"),
      c("topBottomRulesBottom10Percent"),
      c("topBottomRulesAboveAverage"),
      c("topBottomRulesBelowAverage"),
      c("separator"),
      c("topBottomRulesMoreRules"),
    ]),
    c("separator"),
    dataBarMenu,
    colorScaleMenu,
    iconSetMenu,
    c("separator"),
    c("conditionFormatNewRule"),
    dropdown("clearRules", [c("clearCellRules"), c("clearSheetRules")]),
    c("conditionFormatManageRule"),
  ],
  { dropdownMaxWidth: 250 },
);
