import type { IDialogTemplate } from '../types.ts';
import { TemplateNames } from '../names-generated.ts';
import { sr } from './template-resource.ts';

/** TASK 65: Format Table > New Table Style... (name, element list, preview, stripe size). */
export const tableStyleTemplate: IDialogTemplate = {
  templateName:
    TemplateNames.TableStyleDialogTemplate ?? 'tableStyleDialogTemplate',
  title: sr('newTableStyle'),
  modal: true,
  content: [{ type: 'NewTableStyleEditor' }],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

/** TASK 93: PivotTable Styles > New Pivot Table Style... (the trial's own template name). */
export const pivotTableStyleTemplate: IDialogTemplate = {
  templateName:
    TemplateNames.PivotTableStyleDialogTemplate ??
    'pivoTtableStyleDialogTemplate',
  title: sr('newPivotTableStyle'),
  modal: true,
  content: [{ type: 'NewPivotStyleEditor' }],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

/** TASK 65: Cell Styles > Manage Cell States (the working list of `sheet.cellStates`). */
export const cellStatesManagerTemplate: IDialogTemplate = {
  templateName:
    TemplateNames.CellStateManagerTemplate ?? 'cellStateManagerTemplate',
  title: sr('manageCellStates'),
  modal: true,
  content: [{ type: 'CellStatesManagerEditor' }],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

/** TASK 65: the manager's Add button — Create Cell States. */
export const newCellStateTemplate: IDialogTemplate = {
  templateName: TemplateNames.NewCellStateTemplate ?? 'newCellStateTemplate',
  title: sr('createCellStates'),
  modal: true,
  content: [{ type: 'CreateCellStateEditor' }],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
