import type { IDialogTemplate } from '../types.ts';

/* TASK 144 (battery, 11 `*CellType` gallery keys): the trial opens the type's SETTING dialog
 * when a Cell Types gallery item executes (titles transcribed from the running UI: "ButtonList
 * CellType", "File Upload", "Range Template", …) and writes the type only on OK. One template
 * per name; the body renders the settings `applySelectionCellType` puts into the dialog data
 * (DialogHost prefers the runtime `dialogTitle` over the template title). */
const cellTypeSettingTemplate = (
  templateName: string,
  title: string,
): IDialogTemplate => ({
  templateName,
  title,
  modal: true,
  content: [{ type: 'CellTypeSettingEditor' }],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
});
export const cellTypeSettingTemplates: IDialogTemplate[] = [
  cellTypeSettingTemplate(
    'buttonListCellTypeDialogTemplate',
    'ButtonList CellType',
  ),
  cellTypeSettingTemplate(
    'checkboxCellTypeDialogTemplate',
    'CheckBox CellType',
  ),
  cellTypeSettingTemplate(
    'checkboxListCellTypeDialogTemplate',
    'Checkbox List CellType',
  ),
  cellTypeSettingTemplate(
    'comboBoxCellTypeDialogTemplate',
    'ComboBox CellType',
  ),
  cellTypeSettingTemplate(
    'dataObjectCellTypeDialogTemplate',
    'DataObject CellType',
  ),
  cellTypeSettingTemplate(
    'diagonalCellTypeDialogTemplate',
    'Diagonal CellType',
  ),
  cellTypeSettingTemplate('fileUploadCellTypeDialogTemplate', 'File Upload'),
  cellTypeSettingTemplate(
    'hyperlinkCellTypeDialogTemplate',
    'HyperLink CellType',
  ),
  cellTypeSettingTemplate(
    'radioListCellTypeDialogTemplate',
    'Radio List CellType',
  ),
  cellTypeSettingTemplate(
    'rangeTemplateCellTypeDialogTemplate',
    'Range Template',
  ),
  cellTypeSettingTemplate('buttonCellTypeDialogTemplate', 'Button CellType'),
];
