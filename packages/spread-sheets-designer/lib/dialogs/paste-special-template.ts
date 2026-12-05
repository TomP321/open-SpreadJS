import type { IDialogTemplate } from '../types.ts';
import { buttonCtx, check, col, row, text } from './template-helpers.ts';
import { sr } from './template-resource.ts';

export const pasteSpecialTemplate: IDialogTemplate = {
  templateName: 'pasteSpecialDialogTemplate',
  title: sr('pasteSpecial'),
  modal: true,
  chrome: 'sheet',
  content: [
    text(sr('paste')),
    row([
      col(
        [
          {
            type: 'Radio',
            bindingPath: 'paste',
            value: 'all',
            text: sr('all'),
          },
          {
            type: 'Radio',
            bindingPath: 'paste',
            value: 'formulas',
            text: sr('formulas'),
          },
          {
            type: 'Radio',
            bindingPath: 'paste',
            value: 'values',
            text: sr('values'),
          },
          {
            type: 'Radio',
            bindingPath: 'paste',
            value: 'formats',
            text: sr('formats'),
          },
          {
            type: 'Radio',
            bindingPath: 'paste',
            value: 'comments',
            text: sr('comments'),
          },
          {
            type: 'Radio',
            bindingPath: 'paste',
            value: 'validation',
            text: sr('validation'),
          },
        ],
        '175px',
      ),
      col([
        {
          type: 'Radio',
          bindingPath: 'paste',
          value: 'sourceTheme',
          text: sr('allUsingSourceTheme'),
        },
        {
          type: 'Radio',
          bindingPath: 'paste',
          value: 'noBorders',
          text: sr('allExceptBorders'),
        },
        {
          type: 'Radio',
          bindingPath: 'paste',
          value: 'columnWidths',
          text: sr('columnWidths'),
        },
        {
          type: 'Radio',
          bindingPath: 'paste',
          value: 'formulasNumberFormat',
          text: sr('formulasAndNumberFormats'),
        },
        {
          type: 'Radio',
          bindingPath: 'paste',
          value: 'valuesNumberFormat',
          text: sr('valueAndNumberFormats'),
        },
      ]),
    ]),
    text(sr('operation')),
    row([
      col(
        [
          {
            type: 'Radio',
            bindingPath: 'operation',
            value: 'none',
            text: sr('none'),
          },
          {
            type: 'Radio',
            bindingPath: 'operation',
            value: 'add',
            text: sr('add'),
          },
          {
            type: 'Radio',
            bindingPath: 'operation',
            value: 'subtract',
            text: sr('subtract'),
          },
        ],
        '175px',
      ),
      col([
        {
          type: 'Radio',
          bindingPath: 'operation',
          value: 'multiply',
          text: sr('multiply'),
        },
        {
          type: 'Radio',
          bindingPath: 'operation',
          value: 'divide',
          text: sr('divide'),
        },
        {
          type: 'Radio',
          bindingPath: 'operation',
          value: 'transform',
          text: sr('transform'),
        },
      ]),
    ]),
    row([
      col([check('skipBlanks', sr('skipBlanks'))], '175px'),
      col([check('transpose', sr('transpose'))]),
    ]),
  ],
  buttons: [
    {
      text: sr('pasteLink'),
      closeAfterClick: false,
      className: 'gc-paste-link-button',
      click: (context) => {
        const ctx = buttonCtx(context);
        ctx.data.pasteLink = true;
        ctx.designer.closeDialog('pasteSpecialDialogTemplate', true);
        return false;
      },
    },
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
