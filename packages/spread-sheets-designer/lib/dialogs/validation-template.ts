import type { IDialogTemplate } from '../types.ts';
import { TemplateNames } from '../names-generated.ts';
import { buttonCtx, check, labelLine, text } from './template-helpers.ts';
import { sr } from './template-resource.ts';

export const validationDefaults = {
  validationType: 'Any value',
  operator: 6,
  source: '',
  formula2: '',
  ignoreBlank: true,
  inCellDropdown: true,
  showInputMessage: true,
  inputTitle: '',
  inputMessage: '',
  showErrorMessage: true,
  errorStyle: 0,
  errorTitle: '',
  errorMessage: '',
  highlightType: 0,
  highlightColor: 'red',
  // TASK 149 (ex/dv-highlight hl-dogear-ok, official): the draft keeps NO position until the combo is
  // touched — the trial stores dogear with position 0 and icon with its displayed default (4).
  highlightImage: '',
  iconPickerOpen: false,
};
export const dataValidationTemplate: IDialogTemplate = {
  templateName:
    TemplateNames.DataValidationDialogTemplate ??
    'dataValidationDialogTemplate',
  title: sr('dataValidation'),
  modal: true,
  content: [
    {
      type: 'TabControl',
      className: 'gc-validation-tabs',
      items: [
        {
          key: 'settings',
          text: sr('settings'),
          children: [{ type: 'ValidationCriteria' }],
        },
        {
          key: 'input',
          text: sr('inputMessage'),
          children: [
            check(
              'showInputMessage',
              sr('showInputMessageWhenCellIsSelected'),
              'gc-dv-chk',
            ),
            labelLine(
              sr('whenCellIsSelectedShowThisInputMessage'),
              'gc-dv-line',
            ),
            text(sr('title'), 'gc-dv-lbl-a'),
            {
              type: 'TextEditor',
              bindingPath: 'inputTitle',
              className: 'gc-dv-input-title',
              placeholder: sr('title'),
            },
            text(sr('inputMessage2'), 'gc-dv-lbl-b'),
            {
              type: 'TextArea',
              bindingPath: 'inputMessage',
              className: 'gc-dv-input-message',
              placeholder: sr('inputMessage2'),
            },
          ],
        },
        {
          key: 'error',
          text: sr('errorAlert'),
          children: [
            check(
              'showErrorMessage',
              sr('showErrorAlertAfterInvalidDataIsEntered'),
              'gc-dv-chk',
            ),
            labelLine(
              sr('whenUserEntersInvalidDataShowThisErrorAlert'),
              'gc-dv-line',
            ),
            text(sr('style2'), 'gc-dv-lbl-a'),
            {
              type: 'ComboBox',
              bindingPath: 'errorStyle',
              items: ['Stop', 'Warning', 'Information'].map((text, value) => ({
                text,
                value,
              })),
              ariaLabel: sr('style2'),
              className: 'gc-dv-error-style',
            },
            text(sr('title'), 'gc-dv-lbl-b'),
            {
              type: 'TextEditor',
              bindingPath: 'errorTitle',
              className: 'gc-dv-error-title',
              placeholder: sr('title'),
            },
            text(sr('errorMessage'), 'gc-dv-lbl-c'),
            {
              type: 'TextArea',
              bindingPath: 'errorMessage',
              className: 'gc-dv-error-message',
              placeholder: sr('errorMessage'),
            },
          ],
        },
        {
          key: 'highlight',
          text: sr('highlightStyle'),
          children: [{ type: 'ValidationHighlight' }],
        },
      ],
    },
  ],
  buttons: [
    {
      text: sr('clearAll'),
      click: (context) => {
        const ctx = buttonCtx(context);
        for (const [key, value] of Object.entries(validationDefaults))
          ctx.update(key, value);
        return false;
      },
    },
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};
