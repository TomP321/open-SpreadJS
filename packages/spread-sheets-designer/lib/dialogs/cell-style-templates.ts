import type { IDialogTemplate } from '../types.ts';
import { buttonCtx, row, text } from './template-helpers.ts';
import { sr } from './template-resource.ts';

export const cellTemplateTemplate: IDialogTemplate = {
  templateName: 'cellTemplateDialogTemplate', title: sr('createCellTemplate'), modal: true,
  content: [row([text(sr('name2'), 'gc-dialog-label'), { type: 'TextEditor', bindingPath: 'name', placeholder: sr('cellTemplateName') }])],
  buttons: [{ text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true }, { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true }],
};
export const newCellStyleTemplate: IDialogTemplate = {
  templateName: 'newCellStyleDialogTemplate', title: sr('style'), modal: true,
  content: [row([text(sr('styleName'), 'gc-dialog-label'), { type: 'TextEditor', bindingPath: 'name' }])],
  buttons: [
    { text: sr('format'), closeAfterClick: false, className: 'gc-new-cell-style-format', click: (context) => { const ctx = buttonCtx(context); ctx.designer.showCellStyleFormat(); return false; } },
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
