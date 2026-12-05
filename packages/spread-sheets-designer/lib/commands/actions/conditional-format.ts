import {
  applyColorScale,
  applyDataBar,
  applyIconSet,
} from '../sheet-actions.ts';
import { unhandledAction } from './action-handler.ts';
import type { BuiltinAction } from './action-handler.ts';

export const applyConditionalFormatCommands: BuiltinAction = (
  d,
  name,
  _args,
  _sheet,
  _value,
) => {
  switch (name) {
    /* Trial (TASK 75 probe, TASK 109 re-measured): every Highlight Cells Rules / Top
     * Bottom item opens its OWN small dialog (not the New Formatting Rule dialog) and
     * the rule only arrives when that dialog is confirmed. The gallery presets below
     * (bars/scales/icons) apply directly. */
    case 'highlightCellsRulesGreaterThan':
      d.showQuickConditionalRuleDialog('greaterThan');
      return;
    case 'highlightCellsRulesLessThan':
      d.showQuickConditionalRuleDialog('lessThan');
      return;
    case 'highlightCellsRulesBetween':
      d.showQuickConditionalRuleDialog('between');
      return;
    case 'highlightCellsRulesEqualTo':
      d.showQuickConditionalRuleDialog('equalTo');
      return;
    case 'highlightCellsRulesContains':
      d.showQuickConditionalRuleDialog('textContains');
      return;
    case 'highlightCellsRulesDateOccurring':
      d.showQuickConditionalRuleDialog('dateOccurring');
      return;
    case 'highlightCellsRulesDuplicateValues':
      d.showQuickConditionalRuleDialog('duplicate');
      return;
    case 'topBottomRulesTop10':
      d.showQuickConditionalRuleDialog('top10');
      return;
    case 'topBottomRulesTop10Percent':
      d.showQuickConditionalRuleDialog('top10Percent');
      return;
    case 'topBottomRulesBottom10':
      d.showQuickConditionalRuleDialog('bottom10');
      return;
    case 'topBottomRulesBottom10Percent':
      d.showQuickConditionalRuleDialog('bottom10Percent');
      return;
    case 'topBottomRulesAboveAverage':
      d.showQuickConditionalRuleDialog('aboveAverage');
      return;
    case 'topBottomRulesBelowAverage':
      d.showQuickConditionalRuleDialog('belowAverage');
      return;
    case 'gradientFillBlueDataBar':
      applyDataBar(d, 'blue');
      return;
    case 'gradientFillGreenDataBar':
      applyDataBar(d, 'green');
      return;
    case 'gradientFillRedDataBar':
      applyDataBar(d, 'red');
      return;
    case 'gradientFillOrangeDataBar':
      applyDataBar(d, 'orange');
      return;
    case 'gradientFillLightBlueDataBar':
      applyDataBar(d, 'lightblue');
      return;
    case 'gradientFillPurpleDataBar':
      applyDataBar(d, 'purple');
      return;
    case 'solidFillBlueDataBar':
      applyDataBar(d, 'blue', false);
      return;
    case 'solidFillGreenDataBar':
      applyDataBar(d, 'green', false);
      return;
    case 'solidFillRedDataBar':
      applyDataBar(d, 'red', false);
      return;
    case 'solidFillOrangeDataBar':
      applyDataBar(d, 'orange', false);
      return;
    case 'solidFillLightBlueDataBar':
      applyDataBar(d, 'lightblue', false);
      return;
    case 'solidFillPurpleDataBar':
      applyDataBar(d, 'purple', false);
      return;
    case 'colorScaleGyr':
      applyColorScale(d, 'gyr');
      return;
    case 'colorScaleRyg':
      applyColorScale(d, 'ryg');
      return;
    case 'colorScaleGwr':
      applyColorScale(d, 'gwr');
      return;
    case 'colorScaleRwg':
      applyColorScale(d, 'rwg');
      return;
    case 'colorScaleBwr':
      applyColorScale(d, 'bwr');
      return;
    case 'colorScaleRwb':
      applyColorScale(d, 'rwb');
      return;
    case 'colorScaleWr':
      applyColorScale(d, 'wr');
      return;
    case 'colorScaleRw':
      applyColorScale(d, 'rw');
      return;
    case 'colorScaleGw':
      applyColorScale(d, 'gw');
      return;
    case 'colorScaleWg':
      applyColorScale(d, 'wg');
      return;
    case 'colorScaleGy':
      applyColorScale(d, 'gy');
      return;
    case 'colorScaleYg':
      applyColorScale(d, 'yg');
      return;
    case 'iconSetThreeArrowsColored':
      applyIconSet(d, 0);
      return;
    case 'iconSetThreeArrowsGray':
      applyIconSet(d, 1);
      return;
    case 'iconSet3Triangles':
      applyIconSet(d, 2);
      return;
    case 'iconSetFourArrowsGray':
      applyIconSet(d, 11);
      return;
    case 'iconSetFourArrowsColored':
      applyIconSet(d, 10);
      return;
    case 'iconSetFiveArrowsGray':
      applyIconSet(d, 16);
      return;
    case 'iconSetFiveArrowsColored':
      applyIconSet(d, 15);
      return;
    case 'iconSetThreeTrafficLightsUnRimmed':
      applyIconSet(d, 5);
      return;
    case 'iconSetThreeTrafficLightsRimmed':
      applyIconSet(d, 6);
      return;
    case 'iconSetThreeSigns':
      applyIconSet(d, 7);
      return;
    case 'iconSetFourTrafficLights':
      applyIconSet(d, 14);
      return;
    case 'iconSetFourRedToBlack':
      applyIconSet(d, 12);
      return;
    case 'iconSetThreeSymbolsCircled':
      applyIconSet(d, 8);
      return;
    case 'iconSetThreeSymbolsUnCircled':
      applyIconSet(d, 9);
      return;
    case 'iconSetThreeFlags':
      applyIconSet(d, 4);
      return;
    case 'iconSetThreeStars':
      applyIconSet(d, 3);
      return;
    case 'iconSetFourRatings':
      applyIconSet(d, 13);
      return;
    case 'iconSetFiveQuarters':
      applyIconSet(d, 18);
      return;
    case 'iconSetFiveRatings':
      applyIconSet(d, 17);
      return;
    case 'iconSetFiveBoxes':
      applyIconSet(d, 19);
      return;
    default:
      return unhandledAction;
  }
};
