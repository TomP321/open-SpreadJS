import type { IDialogTemplate } from '../types.ts';
import { TemplateNames } from '../names-generated.ts';
import { buttonCtx } from './template-helpers.ts';
import { sr } from './template-resource.ts';

/**
 * Go To (Home > Find & Select): the trial shows a `Go to:` list of the defined
 * names, a `Reference:` editor and a `Special...` button that hands over to
 * the Go To Special dialog.
 */
export const gotoTemplate: IDialogTemplate = {
  templateName: TemplateNames.GotoDialogTemplate ?? 'gotoDialogTemplate',
  title: sr('goTo'),
  modal: true,
  content: [{ type: 'GoToEditor' }],
  buttons: [
    {
      text: sr('special'),
      closeAfterClick: false,
      click: (context) => {
        const ctx = buttonCtx(context);
        ctx.designer.closeDialog(
          TemplateNames.GotoDialogTemplate ?? 'gotoDialogTemplate',
          false,
        );
        ctx.designer.showGoToSpecial();
        return false;
      },
    },
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

/** Go To Special: the trial's `Select` radio groups; OK selects the matches. */
export const gotoSpecialTemplate: IDialogTemplate = {
  templateName:
    TemplateNames.GotoSpecialDialogTemplate ?? 'gotoSpecialDialogTemplate',
  title: sr('goToSpecial'),
  modal: true,
  content: [{ type: 'GoToSpecialEditor' }],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

/** Series (Home > Fill > Series): direction/type/date-unit radios and step/stop. */
export const fillSeriesTemplate: IDialogTemplate = {
  templateName:
    TemplateNames.FillSeriesDialogTemplate ?? 'fillSeriesDialogTemplate',
  title: sr('series'),
  modal: true,
  content: [{ type: 'SeriesEditor' }],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
