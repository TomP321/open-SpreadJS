import type { IDialogTemplate } from '../types.ts';
import { TemplateNames } from '../names-generated.ts';
import { buttonCtx, editor, row, select, text } from './template-helpers.ts';
import { sr } from './template-resource.ts';

export const hyperlinkTemplate: IDialogTemplate = {
  templateName:
    TemplateNames.HyperlinkDialogTemplate ?? 'hyperlinkDialogTemplate',
  title: sr('hyperlink'),
  modal: true,
  content: [
    row([
      text(sr('textToDisplay'), 'gc-dialog-label'),
      {
        type: 'TextEditor',
        bindingPath: 'text',
        placeholder: sr('textToDisplay'),
        className: 'gc-hyperlink-text',
      },
    ]),
    row([
      text(sr('screenTip'), 'gc-dialog-label'),
      {
        type: 'TextEditor',
        bindingPath: 'tooltip',
        placeholder: sr('screenTip'),
        className: 'gc-hyperlink-tooltip',
      },
    ]),
    row([
      text(sr('target'), 'gc-dialog-label'),
      select(
        'target',
        [
          { text: sr('blank'), value: 'blank' },
          { text: sr('self'), value: 'self' },
          { text: sr('parent'), value: 'parent' },
          { text: sr('topFrame'), value: 'top' },
        ],
        'gc-hyperlink-target',
      ),
    ]),
    row([
      text(sr('linkColor'), 'gc-dialog-label'),
      {
        type: 'ColorPicker',
        bindingPath: 'linkColor',
        className: 'gc-hyperlink-color',
      },
      { type: 'Button', text: sr('reset'), command: 'resetLinkColor' },
    ]),
    row([
      text(sr('visitedLinkColor'), 'gc-dialog-label'),
      {
        type: 'ColorPicker',
        bindingPath: 'visitedLinkColor',
        className: 'gc-hyperlink-color',
      },
      { type: 'Button', text: sr('reset'), command: 'resetVisitedLinkColor' },
    ]),
    {
      type: 'TabControl',
      className: 'gc-hyperlink-tabs',
      items: [
        {
          key: 'web',
          text: sr('webPage'),
          children: [
            text(sr('linkToAWebPage')),
            row([
              text(sr('address'), 'gc-dialog-label'),
              editor('address', 'gc-hyperlink-address'),
            ]),
          ],
        },
        {
          key: 'document',
          text: sr('thisDocument'),
          children: [
            row([
              text(sr('typeTheCellReference'), 'gc-dialog-label'),
              {
                type: 'TextEditor',
                bindingPath: 'reference',
                placeholder: sr('typeTheCellReference'),
                className: 'gc-hyperlink-reference',
              },
            ]),
            // TASK 149 (probe6-hlink, official): the trial's "This Document" tab lists the workbook's
            // places ("Cell Reference": every sheet, then "Defined Names"); clicking a sheet writes
            // `<SheetName>!A1` into the reference field without switching sheets.
            { type: 'HyperlinkPlace', className: 'gc-hyperlink-place' },
          ],
        },
        {
          key: 'email',
          text: sr('emailAddress'),
          children: [
            row([
              text(sr('eMailAddress'), 'gc-dialog-label'),
              {
                type: 'TextEditor',
                bindingPath: 'email',
                placeholder: sr('eMailAddress'),
                className: 'gc-hyperlink-email',
              },
            ]),
            row([
              text(sr('subject'), 'gc-dialog-label'),
              editor('subject', 'gc-hyperlink-subject'),
            ]),
          ],
        },
      ],
    },
  ],
  buttons: [
    {
      text: sr('remove'),
      closeAfterClick: false,
      click: (context) => {
        const ctx = buttonCtx(context);
        ctx.data.remove = true;
        ctx.designer.closeDialog(
          TemplateNames.HyperlinkDialogTemplate ?? 'hyperlinkDialogTemplate',
          true,
        );
        return false;
      },
    },
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
