import type { IDialogTemplate } from '../types.ts';
import { row, text } from './template-helpers.ts';
import { sr } from './template-resource.ts';

/**
 * TASK 74: "Sparkline Weight" (the Sparkline ▸ Style ▸ weight combo's Custom
 * Weight... row). Trial structure transcribed from the running dialog: title
 * "Sparkline Weight", the question "Enter the Sparkline weight(pt)", one text
 * input prefilled with the current POINTS value, OK/Cancel.
 */
export const sparklineWeightTemplate: IDialogTemplate = {
  templateName: 'sparklineWeightDialogTemplate',
  title: sr('sparklineWeight'),
  modal: true,
  content: [
    row([
      text(sr('enterTheSparklineWeightPt'), 'gc-dialog-label'),
      {
        type: 'TextEditor',
        bindingPath: 'weight',
        className: 'gc-sparkline-weight-value',
      },
    ]),
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
