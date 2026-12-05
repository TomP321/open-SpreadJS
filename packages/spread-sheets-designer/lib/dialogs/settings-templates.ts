import type { IDialogTemplate } from '../types.ts';
import { TemplateNames } from '../names-generated.ts';
import { sr } from './template-resource.ts';

/** Spread Settings: the seven tabs of the trial's workbook settings window. */
export const spreadSettingTemplate: IDialogTemplate = {
  templateName:
    TemplateNames.SpreadSettingDialogTemplate ?? 'spreadSettingDialogTemplate',
  title: sr('spreadSettings'),
  modal: true,
  content: [
    {
      type: 'SpreadSettingsEditor',
      bindingPath: 'tabOption',
      className: 'tab-control',
    },
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

/** Sheet Settings: the four tabs of the trial's worksheet settings window. */
export const sheetSettingTemplate: IDialogTemplate = {
  templateName:
    TemplateNames.SheetSettingDialogTemplate ?? 'sheetSettingDialogTemplate',
  title: sr('sheetSettings'),
  modal: true,
  content: [{ type: 'SheetSettingsEditor', bindingPath: 'tabOption' }],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

/** Built-in file icon manager behind the General tab's `Manage Icons` button. */
export const builtInFileIconsTemplate: IDialogTemplate = {
  templateName:
    TemplateNames.BuiltInFileIconsDialogTemplate ??
    'BuiltInFileIconsDialogTemplate',
  title: sr('builtInFileIconSetting'),
  modal: true,
  content: [{ type: 'BuiltInFileIconsEditor', bindingPath: 'icons' }],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

/** Sheet-tab state style manager behind the `Manage Style` buttons. */
export const tabStyleSettingTemplate: IDialogTemplate = {
  templateName:
    TemplateNames.TabStyleSettingDialogTemplate ??
    'TabStyleSettingDialogTemplate',
  title: sr('style'),
  modal: true,
  content: [{ type: 'TabStyleEditor', bindingPath: 'styles' }],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
