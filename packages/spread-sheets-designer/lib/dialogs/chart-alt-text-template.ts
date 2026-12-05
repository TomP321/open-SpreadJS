import type { IDialogTemplate } from '../types.ts';
import { row, text } from './template-helpers.ts';
import { sr } from './template-resource.ts';

/** TASK 74: chart "Alt Text" (Chart Design > Accessibility); trial question transcribed. */
export const chartAltTextTemplate: IDialogTemplate = {
  templateName: 'chartAltTextDialogTemplate',
  title: sr('altText'),
  modal: true,
  content: [
    text(
      sr('howWouldYouDescribeThisObjectAndItsContextToSomeoneWhoIsBlind'),
      'gc-alt-text-question',
    ),
    row([
      text(sr('altText2'), 'gc-dialog-label'),
      {
        type: 'TextEditor',
        bindingPath: 'alt',
        className: 'gc-alt-text-value',
      },
    ]),
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
