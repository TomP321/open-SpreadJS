/* The built-in dialog templates added after the Format Cells and Find/Replace
 * dialogs (M6b onward): tables, hyperlinks, functions, names, data operations,
 * protection, page setup, sheet management, cell types, shapes/charts and the
 * paste-special and style dialogs. Pure declarative template data; the
 * registry wiring lives in templates.ts. */
import type { IDialogTemplate } from '../types.ts';
import { TemplateNames } from '../names-generated.ts';
import { row, text } from './template-helpers.ts';
import { sr } from './template-resource.ts';
import { hyperlinkTemplate } from './hyperlink-template.ts';
import { insertFunctionTemplate, functionArgumentsTemplate, nameManagerTemplate, newNameTemplate } from './function-name-templates.ts';
import { spreadSettingTemplate, sheetSettingTemplate, builtInFileIconsTemplate, tabStyleSettingTemplate } from './settings-templates.ts';
import { dataValidationTemplate } from './validation-template.ts';
import { sortTemplate, removeDuplicatesTemplate, textToColumnsTemplate, subtotalTemplate, groupTemplate, ungroupTemplate } from './data-operation-templates.ts';
import { goalSeekTemplate, goalSeekStatusTemplate } from './goal-seek-template.ts';
import { zoomTemplate, protectSheetTemplate, unprotectSheetTemplate, confirmPasswordTemplate, protectWorkbookTemplate, commentTemplate } from './protection-templates.ts';
import { pageSetupTemplate } from './page-setup-template.ts';
import { renameSheetTemplate, sheetTagTemplate, moveOrCopySheetTemplate, tabColorDialogTemplate, unhideSheetTemplate, sizeTemplates, standardTemplates } from './sheet-management-templates.ts';
import { insertSlicerTemplate, barcodeTemplate, shapeSizeTemplate, cameraTemplate } from './shape-insert-templates.ts';
import { sparklineTemplate, formulaSparklineTemplate } from './sparkline-templates.ts';
import { shapeLinkTemplate, insertCellsTemplate, deleteCellsTemplate, cellTagTemplate, defaultValueTemplate, transformCellsTemplate, richTextTemplate } from './cell-context-templates.ts';
import { headerCellsTemplate, outlineColumnTemplate } from './header-cell-templates.ts';
import { pasteSpecialTemplate } from './paste-special-template.ts';
import { cellTemplateTemplate, newCellStyleTemplate } from './cell-style-templates.ts';
import { changeChartTypeTemplate, insertChartTemplate, selectDataTemplate, addSeriesTemplate, editSeriesTemplate, categoryLabelsTemplate, hiddenEmptyCellsTemplate, moveChartTemplate, formatChartAreaTemplate } from './chart-templates.ts';
import { resizeTableTemplate } from './resize-table-template.ts';
import { sparklineWeightTemplate } from './sparkline-weight-template.ts';
import { chartAltTextTemplate } from './chart-alt-text-template.ts';
import { gotoTemplate, gotoSpecialTemplate, fillSeriesTemplate } from './goto-series-templates.ts';
import { tableStyleTemplate, pivotTableStyleTemplate, cellStatesManagerTemplate, newCellStateTemplate } from './custom-style-templates.ts';
import { newFormattingRuleTemplate, cfQuickRuleTemplate, ruleManagerTemplate } from './conditional-rule-templates.ts';
import { cellTypeSettingTemplates } from './cell-type-templates.ts';

export { validationDefaults } from './validation-template.ts';
export { CF_QUICK_RULE_TEMPLATE } from './conditional-rule-templates.ts';
export { cellTypeSettingTemplates } from './cell-type-templates.ts';

/* M6b dialogs ------------------------------------------------------------- */
/**
 * TASK 68: the trial's Create Table dialog is tiny — the question, one range
 * editor with the range-picker button and OK/Cancel. The header row is
 * detected from the data (`showInsertTable`), not asked for.
 */
const insertTableTemplate: IDialogTemplate = {
  templateName: TemplateNames.InsertTableDialogTemplate ?? 'insertTableDialogTemplate',
  title: sr('createTable'), modal: true,
  content: [
    text(sr('whereIsTheDataForYourTable'), 'gc-create-table-question'),
    /* TASK 148 (real-event DOM probe on the trial): both the range input and its picker button
     * carry the DIALOG TITLE ("Create Table") as accessible name, and the row is the bordered
     * 185x28 `.gc-range-select` container (1px #d1d1d1, radius 4, padding 1) holding a
     * borderless 159x16 input and a bare 22x22 button. */
    row([
      { type: 'TextEditor', bindingPath: 'range', placeholder: sr('createTable'), className: 'gc-insert-table-range gc-create-table-range' },
      { type: 'RangePickButton', target: 'range', placeholder: sr('createTable'), className: 'gc-create-table-pick' },
    ], 'gc-create-table-range-row'),
  ],
  buttons: [{ text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true }, { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true }],
};

export const extraTemplates: IDialogTemplate[] = [
  renameSheetTemplate, sheetTagTemplate, unhideSheetTemplate, moveOrCopySheetTemplate, tabColorDialogTemplate, ...sizeTemplates, ...standardTemplates, insertSlicerTemplate,
  insertTableTemplate, hyperlinkTemplate, insertFunctionTemplate, functionArgumentsTemplate, nameManagerTemplate, newNameTemplate,
  dataValidationTemplate, sortTemplate, removeDuplicatesTemplate, textToColumnsTemplate, subtotalTemplate,
  groupTemplate, ungroupTemplate,
  goalSeekTemplate, goalSeekStatusTemplate, zoomTemplate, protectSheetTemplate, unprotectSheetTemplate, confirmPasswordTemplate, protectWorkbookTemplate, commentTemplate,
  barcodeTemplate, cameraTemplate, sparklineTemplate, shapeLinkTemplate, shapeSizeTemplate,
  insertCellsTemplate, deleteCellsTemplate, cellTagTemplate, defaultValueTemplate, transformCellsTemplate,
  richTextTemplate, headerCellsTemplate, outlineColumnTemplate, pasteSpecialTemplate, cellTemplateTemplate,
  changeChartTypeTemplate, insertChartTemplate, selectDataTemplate, addSeriesTemplate, editSeriesTemplate, categoryLabelsTemplate, hiddenEmptyCellsTemplate,
  moveChartTemplate, formatChartAreaTemplate, newCellStyleTemplate,
  resizeTableTemplate, chartAltTextTemplate, sparklineWeightTemplate,
  pageSetupTemplate, spreadSettingTemplate, sheetSettingTemplate, builtInFileIconsTemplate, tabStyleSettingTemplate,
  gotoTemplate, gotoSpecialTemplate, fillSeriesTemplate,
  tableStyleTemplate, pivotTableStyleTemplate, cellStatesManagerTemplate, newCellStateTemplate, newFormattingRuleTemplate, cfQuickRuleTemplate, ruleManagerTemplate,
  formulaSparklineTemplate, ...cellTypeSettingTemplates,
];
