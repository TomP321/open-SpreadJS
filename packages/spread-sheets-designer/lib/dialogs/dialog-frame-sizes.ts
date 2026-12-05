/** Outer size [width, height?] in px of a dialog frame (border included) for the templates whose size the
 * reference fixes; every other template sizes itself from its content. Measured on the reference at DPR 1. */
const FRAME_SIZES: ReadonlyMap<string, readonly [number, number?]> = new Map([
  ['formatDialogTemplate', [678, 576.66]],
  ['pageSetupDialog', [564, 551.66]],
  // Create PivotTable from a range (from a data table the reference grows to 338x366.7).
  ['insertPivotTableDialogTemplate', [338, 258.66]],
  ['tabColorDialog', [338, 361.66]],
  ['moveOrCopySheetDialog', [328, 253.66]],
  ['cellTagDialogTemplate', [334, 191]],
  ['defaultValueDialogTemplate', [313, 129]],
  ['richTextDialogTemplate', [668, 432]],
  ['transformCellsDialogTemplate', [414, 168]],
  ['outlineColumnDialogTemplate', [377, 189]],
  ['cellTemplateDialogTemplate', [320, 200]],
  ['newCellStyleDialogTemplate', [288, 157.7]],
  ['newCellStateTemplate', [380, 267.66]],
  ['insertSlicerDialogTemplate', [291, 494.66]],
  ['cellStateManagerTemplate', [547, 395.7]],
  ['ruleManagerDialogTemplate', [767, 404.7]],
  ['insertCellsDialogTemplate', [228, 256.7]],
  ['deleteCellsDialogTemplate', [228, 256.7]],
  ['columnWidthDialogTemplate', [244, 121.7]],
  ['defaultRowHeightDialogTemplate', [278.8, 121.7]],
  ['defaultColumnWidthDialogTemplate', [293.4, 121.7]],
  ['protectSheetDialogTemplate', [278, 535.7]],
  ['rowHeightDialogTemplate', [231.4, 121.7]],
  ['headerCellsDialogTemplate', [738, 716.7]],
  ['buttonCellTypeDialogTemplate', [287, 334.7]],
  ['buttonListCellTypeDialogTemplate', [628, 659.7]],
  ['checkboxCellTypeDialogTemplate', [540, 401.7]],
  ['checkboxListCellTypeDialogTemplate', [628, 411.7]],
  ['comboBoxCellTypeDialogTemplate', [488, 493.7]],
  ['diagonalCellTypeDialogTemplate', [488, 416.7]],
  ['hyperlinkCellTypeDialogTemplate', [264, 292.7]],
  ['radioListCellTypeDialogTemplate', [628, 561.7]],
  ['rangeTemplateCellTypeDialogTemplate', [304.7, 168.7]],
  ['fileUploadCellTypeDialogTemplate', [354, 362.7]],
  ['dataObjectCellTypeDialogTemplate', [449.3, 140.7]],
  ['fillSeriesDialogTemplate', [399.7, 272.7]],
  ['customSortDialogTemplate', [788, 416.7]],
  ['gotoDialogTemplate', [332, 333.7]],
  ['gotoSpecialDialogTemplate', [340.1, 321.6]],
  ['insertTableDialogTemplate', [203, 158.7]],
  ['insertChartDialogTemplate', [658, 567.7]],
  ['barcodeDialogTemplate', [660, 393.3]],
  ['hyperlinkDialogTemplate', [438, 528.7]],
  ['cameraShapeDialogTemplate', [244.1, 158.7]],
  ['createSparklinesDialogTemplate', [349, 247.7]],
  ['insertFunctionDialogTemplate', [548, 532.7]],
  ['nameManagerDialogTemplate', [610, 374.7]],
  ['removeDuplicatesTemplate', [508, 300.7]],
  ['dataValidationDialogTemplate', [598, 526.7]],
  ['group', [200.2, 170.3]],
  ['ungroup', [200.2, 170.3]],
  ['GoalSeekDialogTemplate', [338, 297.3]],
  ['zoomDialogTemplate', [200.2, 297.3]],
  ['spreadSettingDialogTemplate', [758, 496.7]],
  ['sheetSettingDialogTemplate', [568, 401.7]],
  ['tableStyleDialogTemplate', [589, 421.7]],
  ['moveChartDialogTemplate', [438, 280.7]],
  ['newNameTemplate', [388, 290.7]],
  ['pivoTtableStyleDialogTemplate', [589, 416.7]],
]);

/** Outer size of the Find and Replace frame per active tab (the Replace tab shows a second row). */
const FIND_SIZES: Readonly<Record<string, readonly [number, number?]>> = {
  find: [508, 204.66],
  replace: [527, 240.66],
};

/** Outer size of the quick conditional-format dialogs per rule kind (each kind lays its row out differently). */
const QUICK_RULE_SIZES: Readonly<Record<string, readonly [number, number?]>> = {
  greaterThan: [460.3, 158.66],
  lessThan: [460.3, 158.66],
  between: [681.4, 158.66],
  equalTo: [464.3, 158.66],
  textContains: [464.3, 158.66],
  dateOccurring: [419.3, 155.66],
  duplicate: [389.3, 155.66],
  top10: [442.3, 155.66],
  bottom10: [442.3, 155.66],
  top10Percent: [456.3, 155.66],
  bottom10Percent: [456.3, 155.66],
  aboveAverage: [388.8, 155.66],
  belowAverage: [388.8, 155.66],
};

import { newRuleFrameSize } from './cf-new-rule-sizes.ts';

/** Fixed frame size of the template `name`, if the reference fixes one. */
export function dialogFrameSize(
  name: string,
  activeTab?: string,
): readonly [number, number?] | undefined {
  if (name === 'findDialogTemplate') return FIND_SIZES[activeTab ?? 'find'];
  if (name === 'conditionalFormatQuickRuleDialogTemplate')
    return QUICK_RULE_SIZES[activeTab ?? ''];
  // The Text to Columns wizard is one template for the three steps; the reference sizes each step.
  if (name.startsWith('textToColumnDialogWizard'))
    return activeTab === '2' ? [548, 516.66] : [548, 524.66];
  if (name === 'newFormattingRuleDialogTemplate')
    return newRuleFrameSize(activeTab ?? '0');
  return FRAME_SIZES.get(name);
}
