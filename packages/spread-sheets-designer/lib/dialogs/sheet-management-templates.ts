import type { IDialogTemplate } from '../types.ts';
import { TemplateNames } from '../names-generated.ts';
import { buttonCtx, check, editor, row, text } from './template-helpers.ts';
import { sr } from './template-resource.ts';

export const renameSheetTemplate: IDialogTemplate = {
  templateName: 'renameSheetDialog',
  title: sr('renameSheet'),
  modal: true,
  content: [
    row([
      text(sr('sheetName'), 'gc-dialog-label'),
      editor('name', 'gc-name-editor'),
    ]),
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

export const sheetTagTemplate: IDialogTemplate = {
  templateName: 'sheetTagDialog',
  title: sr('sheetTagDialog'),
  modal: true,
  content: [
    text(sr('tag')),
    { type: 'TextArea', bindingPath: 'tag', placeholder: sr('tag') },
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
    {
      text: sr('clear'),
      closeAfterClick: false,
      click: (context) => {
        const ctx = buttonCtx(context);
        ctx.designer.getWorkbook().getActiveSheet().tag(null);
        ctx.designer.closeDialog('sheetTagDialog', false);
        return false;
      },
    },
  ],
};

export const moveOrCopySheetTemplate: IDialogTemplate = {
  templateName: 'moveOrCopySheetDialog',
  title: sr('moveOrCopy'),
  modal: true,
  content: [
    text(sr('moveSelectedSheets')),
    text(sr('beforeSheet')),
    { type: 'MoveOrCopySheetList' },
    check('copy', sr('createACopy')),
  ],
};

export const tabColorDialogTemplate: IDialogTemplate = {
  templateName: 'tabColorDialog',
  title: sr('color'),
  modal: true,
  content: [{ type: 'TabColorEditor' }],
};

export const unhideSheetTemplate: IDialogTemplate = {
  templateName: TemplateNames.UnhideSheetTemplate,
  title: sr('unhide'),
  modal: true,
  content: [text(sr('unhideSheets')), { type: 'UnhideSheetList' }],
};

export const sizeTemplates: IDialogTemplate[] = ['Row', 'Column'].map(
  (axis) => ({
    templateName:
      axis === 'Row'
        ? TemplateNames.RowHeightDialogTemplate
        : TemplateNames.ColumnWidthDialogTemplate,
    title: axis === 'Row' ? sr('rowHeight') : sr('columnWidth'),
    modal: true,
    content: [
      row([
        text(
          axis === 'Row' ? sr('rowHeightColon') : sr('columnWidthColon'),
          'gc-dialog-label',
        ),
        {
          type: 'TextEditor',
          bindingPath: 'size',
          placeholder:
            axis === 'Row' ? sr('rowHeightColon') : sr('columnWidthColon'),
        },
      ]),
    ],
    buttons: [
      { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
      { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
    ],
  }),
);

/* TASK 68: the trial's Standard Height / Standard Width dialogs (commands
 * `defaultRowHeight` / `defaultColumnWidth`) — one labelled editor each. */
export const standardTemplates: IDialogTemplate[] = ['Row', 'Column'].map(
  (axis) => ({
    templateName:
      axis === 'Row'
        ? (TemplateNames.DefaultRowHeightDialogTemplate ??
          'defaultRowHeightDialogTemplate')
        : (TemplateNames.DefaultColumnWidthDialogTemplate ??
          'defaultColumnWidthDialogTemplate'),
    title: axis === 'Row' ? sr('standardHeight') : sr('standardWidth'),
    modal: true,
    content: [
      row([
        text(
          axis === 'Row'
            ? sr('standardRowHeightColon')
            : sr('standardColumnWidthColon'),
          'gc-dialog-label',
        ),
        {
          type: 'TextEditor',
          bindingPath: 'size',
          placeholder:
            axis === 'Row'
              ? sr('standardRowHeightColon')
              : sr('standardColumnWidthColon'),
        },
      ]),
    ],
    buttons: [
      { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
      { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
    ],
  }),
);
