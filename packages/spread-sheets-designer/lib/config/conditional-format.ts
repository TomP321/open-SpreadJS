import { commandId, dropdown } from './builders.ts';
import { dataBarMenu } from './conditional-data-bars.ts';
import { colorScaleMenu } from './conditional-color-scales.ts';
import { iconSetMenu } from './conditional-icon-sets.ts';

export const conditionalFormatMenu = dropdown(
  'conditionFormat',
  [
    dropdown('highlightCellsRules', [
      commandId('highlightCellsRulesGreaterThan'),
      commandId('highlightCellsRulesLessThan'),
      commandId('highlightCellsRulesBetween'),
      commandId('highlightCellsRulesEqualTo'),
      commandId('highlightCellsRulesContains'),
      commandId('highlightCellsRulesDateOccurring'),
      commandId('highlightCellsRulesDuplicateValues'),
      commandId('separator'),
      commandId('highlightCellsMoreRules'),
    ]),
    dropdown('topBottomRules', [
      commandId('topBottomRulesTop10'),
      commandId('topBottomRulesTop10Percent'),
      commandId('topBottomRulesBottom10'),
      commandId('topBottomRulesBottom10Percent'),
      commandId('topBottomRulesAboveAverage'),
      commandId('topBottomRulesBelowAverage'),
      commandId('separator'),
      commandId('topBottomRulesMoreRules'),
    ]),
    commandId('separator'),
    dataBarMenu,
    colorScaleMenu,
    iconSetMenu,
    commandId('separator'),
    commandId('conditionFormatNewRule'),
    dropdown('clearRules', [
      commandId('clearCellRules'),
      commandId('clearSheetRules'),
    ]),
    commandId('conditionFormatManageRule'),
  ],
  { dropdownMaxWidth: 250 },
);
