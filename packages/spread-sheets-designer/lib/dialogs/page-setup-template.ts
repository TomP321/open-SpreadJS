import type { IDialogTemplate } from '../types.ts';
import { sr } from './template-resource.ts';

/**
 * Page Setup dialog: the trial's four tabs (Page / Margins / Header & Footer /
 * Sheet). Every field is bound into the `draft` object, which `page-setup.ts`
 * reads from and writes back to the sheet's `printInfo()`.
 */
export const pageSetupTemplate: IDialogTemplate = {
  templateName: 'pageSetupDialog',
  title: sr('pageSetup'),
  modal: true,
  content: [
    {
      type: 'TabControl',
      className: 'gc-page-setup-tabs',
      items: [
        {
          key: 'page',
          text: sr('page'),
          children: [{ type: 'PageSetupPage' }],
        },
        {
          key: 'margins',
          text: sr('margins'),
          children: [{ type: 'PageMargins' }],
        },
        {
          key: 'header',
          text: sr('headerFooter'),
          children: [{ type: 'PageHeaderFooter' }],
        },
        {
          key: 'print',
          text: sr('sheet'),
          children: [{ type: 'PageSheetTab' }],
        },
      ],
    },
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
