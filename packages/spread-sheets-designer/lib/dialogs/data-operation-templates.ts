import type { IDialogTemplate } from '../types.ts';
import { TemplateNames } from '../names-generated.ts';
import { buttonCtx } from './template-helpers.ts';
import { sr } from './template-resource.ts';
import { textToColumnsStep } from './DataDialogs.tsx';

export const sortTemplate: IDialogTemplate = {
  templateName:
    TemplateNames.CustomSortDialogTemplate ?? 'customSortDialogTemplate',
  title: sr('sort'),
  modal: true,
  content: [{ type: 'CustomSortBody', className: 'gc-custom-sort-body' }],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

export const removeDuplicatesTemplate: IDialogTemplate = {
  templateName:
    TemplateNames.RemoveDuplicatesTemplate ?? 'removeDuplicatesTemplate',
  title: sr('removeDuplicates'),
  modal: true,
  content: [{ type: 'RemoveDuplicatesBody' }],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

export const textToColumnsTemplate: IDialogTemplate = {
  templateName:
    TemplateNames.TextToColumnDialogWizardStep1Template ??
    'textToColumnDialogWizardStep1Template',
  title: sr('convertTextToColumnsWizard'),
  modal: true,
  content: [{ type: 'TextToColumnsWizard' }],
  /* TASK 152 (`.probe/t152/t2csteps-official.json`): the trial's wizard footer is the dialog's
   * own footer (`(1,478) 546x45.7`, buttons Cancel 82 @180, "< Back" 82 @272, "Next >" 80 @364,
   * "Finish" 80 @454) and it keeps ALL FOUR buttons mounted on every step: "< Back" is disabled
   * on step 1 (measured bg #f0f0f0 / color #bdbdbd / cursor not-allowed), "Next >" on step 3, and
   * the green paint sits on "Next >" for steps 1-2 and on "Finish" for step 3. */
  buttons: [
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
    {
      text: sr('backWizard'),
      closeAfterClick: false,
      /* TASK 152 (battery T2C step1): the trial's "< Back" on step 1 has the disabled PAINT but
       * el.disabled/aria-disabled are ABSENT (battery disabled false; cursor not-allowed measured). */
      styledDisabledWhen: (data) => Number(data.step ?? 1) <= 1,
      click: (context) => {
        const ctx = buttonCtx(context);
        textToColumnsStep(
          ctx.update,
          Math.max(1, Number(ctx.data.step ?? 1) - 1),
        );
        return false;
      },
    },
    {
      text: sr('nextGt'),
      closeAfterClick: false,
      disabledWhen: (data) => Number(data.step ?? 1) >= 3,
      primaryWhen: (data) => Number(data.step ?? 1) < 3,
      click: (context) => {
        const ctx = buttonCtx(context);
        textToColumnsStep(
          ctx.update,
          Math.min(3, Number(ctx.data.step ?? 1) + 1),
        );
        return false;
      },
    },
    /* TASK 108 (trial probe, kept): Finish is live on every step and commits the wizard. */
    {
      text: sr('finish'),
      buttonType: 'Ok',
      closeAfterClick: true,
      primaryWhen: (data) => Number(data.step ?? 1) >= 3,
    },
  ],
};

export const subtotalTemplate: IDialogTemplate = {
  templateName:
    TemplateNames.SubTotalDialogTemplate ?? 'subTotalDialogTemplate',
  title: sr('subtotal'),
  modal: true,
  content: [{ type: 'SubtotalBody' }],
  buttons: [
    {
      text: sr('remove'),
      closeAfterClick: false,
      click: (context) => {
        const ctx = buttonCtx(context);
        ctx.designer.removeSubtotalsNow(ctx.data);
        return false;
      },
    },
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

/* TASK 108 (trial probe on `?side=official`): Group.../Ungroup... open the same small card —
 * a "Group"/"Ungroup" fieldset with Rows/Columns radios (Rows default) and OK/Cancel. */
const outlineAxisTemplate = (kind: 'group' | 'ungroup'): IDialogTemplate => ({
  templateName: kind,
  title: sr(kind),
  modal: true,
  content: [
    {
      type: 'GroupBox',
      text: sr(kind),
      className: 'gc-outline-axis',
      children: [
        { type: 'Radio', bindingPath: 'axis', value: 'rows', text: sr('rows') },
        {
          type: 'Radio',
          bindingPath: 'axis',
          value: 'columns',
          text: sr('columns'),
        },
      ],
    },
  ],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
});
export const groupTemplate = outlineAxisTemplate('group');
export const ungroupTemplate = outlineAxisTemplate('ungroup');
