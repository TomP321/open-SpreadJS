import type { IDialogTemplate } from '../types.ts';
import { row, text } from './template-helpers.ts';
import { sr } from './template-resource.ts';

/**
 * TASK 74: "Resize Table" (Table Design tab). Labels and the note are transcribed
 * from the running trial: it prefills the table's own range and keeps its header row.
 */
export const resizeTableTemplate: IDialogTemplate = {
  templateName: 'resizeTableDialogTemplate',
  title: sr('resizeTable'),
  modal: true,
  content: [
    row([
      text(sr('selectTheNewDataRangeForYourTable'), 'gc-resize-table-question'),
      {
        type: 'TextEditor',
        bindingPath: 'range',
        className: 'gc-resize-table-range',
      },
    ]),
    text(
      sr(
        'noteTheHeadersMustRemainInTheSameRowAndTheResultingTableRangeMustOverlapTheOriginalTableRange',
      ),
      'gc-resize-table-note',
    ),
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
