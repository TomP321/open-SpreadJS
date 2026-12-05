import type { IDialogTemplate } from '../types.ts';
import {
  buttonCtx,
  col,
  number,
  row,
  select,
  text,
} from './template-helpers.ts';
import { sr } from './template-resource.ts';

/** Shape hyperlink dialog. */
export const shapeLinkTemplate: IDialogTemplate = {
  templateName: 'shapeHyperlinkDialogTemplate',
  title: sr('editHyperlink'),
  modal: true,
  content: [
    row([
      text(sr('typeTheWebPageAddress'), 'gc-dialog-label'),
      {
        type: 'TextEditor',
        bindingPath: 'url',
        className: 'gc-shape-link-url',
      },
    ]),
    row([
      text(sr('tooltip'), 'gc-dialog-label'),
      {
        type: 'TextEditor',
        bindingPath: 'tooltip',
        className: 'gc-shape-link-tooltip',
      },
    ]),
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

/** Context menu dialogs (task 61): Insert/Delete cell shifts with trial-style radio options. */
export const insertCellsTemplate: IDialogTemplate = {
  templateName: 'insertCellsDialogTemplate',
  title: sr('insert'),
  modal: true,
  content: [
    // The official dialog frames the four options in a group box titled like the dialog, one option per line.
    {
      type: 'GroupBox',
      text: sr('insert'),
      className: 'gc-shift-cells-group',
      children: [
        {
          type: 'Radio',
          bindingPath: 'shift',
          value: 'right',
          text: sr('shiftCellsRight'),
        },
        {
          type: 'Radio',
          bindingPath: 'shift',
          value: 'down',
          text: sr('shiftCellsDown'),
        },
        {
          type: 'Radio',
          bindingPath: 'shift',
          value: 'row',
          text: sr('entireRow'),
        },
        {
          type: 'Radio',
          bindingPath: 'shift',
          value: 'column',
          text: sr('entireColumn'),
        },
      ],
    },
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
export const deleteCellsTemplate: IDialogTemplate = {
  templateName: 'deleteCellsDialogTemplate',
  title: sr('delete'),
  modal: true,
  content: [
    // The official dialog frames the four options in a group box titled like the dialog, one option per line.
    {
      type: 'GroupBox',
      text: sr('delete'),
      className: 'gc-shift-cells-group',
      children: [
        {
          type: 'Radio',
          bindingPath: 'shift',
          value: 'left',
          text: sr('shiftCellsLeft'),
        },
        {
          type: 'Radio',
          bindingPath: 'shift',
          value: 'up',
          text: sr('shiftCellsUp'),
        },
        {
          type: 'Radio',
          bindingPath: 'shift',
          value: 'row',
          text: sr('entireRow'),
        },
        {
          type: 'Radio',
          bindingPath: 'shift',
          value: 'column',
          text: sr('entireColumn'),
        },
      ],
    },
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
export const cellTagTemplate: IDialogTemplate = {
  templateName: 'cellTagDialogTemplate',
  title: sr('cellTagDialog'),
  modal: true,
  content: [
    text(sr('tag')),
    { type: 'TextArea', bindingPath: 'tag', placeholder: sr('tag') },
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
    // Clear removes the tag entirely (the property is gone, like in the trial).
    {
      text: sr('clear'),
      closeAfterClick: false,
      click: (context) => {
        const ctx = buttonCtx(context);
        ctx.data.tag = undefined;
        ctx.data.cleared = true;
        ctx.designer.closeDialog('cellTagDialogTemplate', true);
        return false;
      },
    },
  ],
};
export const defaultValueTemplate: IDialogTemplate = {
  templateName: 'defaultValueDialogTemplate',
  title: sr('defaultValueDialog'),
  modal: true,
  content: [
    row([
      text(sr('theDefaultValue'), 'gc-dialog-label'),
      {
        type: 'TextEditor',
        bindingPath: 'value',
        placeholder: sr('theDefaultValue'),
      },
    ]),
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
export const transformCellsTemplate: IDialogTemplate = {
  templateName: 'transformCellsDialogTemplate',
  title: sr('transformCells'),
  modal: true,
  content: [
    row([
      text(sr('formula'), 'gc-dialog-label'),
      col([
        text('= LAMBDA( x,'),
        {
          type: 'TextArea',
          bindingPath: 'formula',
          placeholder: sr('enterTheFormulaEGUPPERX'),
        },
        text(')'),
      ]),
    ]),
    row([
      text(sr('scope2'), 'gc-dialog-label'),
      select('scope', [{ text: sr('byCell'), value: 'cell' }]),
    ]),
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
export const richTextTemplate: IDialogTemplate = {
  templateName: 'richTextDialogTemplate',
  title: sr('richTextDialog'),
  modal: true,
  content: [
    row([
      select(
        'fontFamily',
        [
          { text: sr('calibri'), value: 'Calibri' },
          { text: sr('arial'), value: 'Arial' },
          { text: sr('timesNewRoman'), value: 'Times New Roman' },
          { text: sr('tahoma'), value: 'Tahoma' },
          { text: sr('verdana'), value: 'Verdana' },
        ],
        'gc-rich-text-font',
      ),
      number('fontSize', 'gc-rich-text-size'),
    ]),
    {
      type: 'TextArea',
      bindingPath: 'content',
      placeholder: sr('a'),
      className: 'gc-rich-text-content',
    },
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
