import type { IDialogTemplate } from '../types.ts';
import { TemplateNames } from '../names-generated.ts';
import { buttonCtx } from './template-helpers.ts';
import { sr } from './template-resource.ts';

/** TASK 65 item 4: the New Formatting Rule dialog (all seven rule kinds). */
export const newFormattingRuleTemplate: IDialogTemplate = {
  templateName:
    TemplateNames.NewFormattingRuleDialogTemplate ??
    'newFormattingRuleDialogTemplate',
  title: sr('newFormattingRule'),
  modal: true,
  content: [{ type: 'NewFormattingRuleEditor' }],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

/** TASK 109: the Conditional Format quick-rule dialogs — one small modal per gallery
 *  item (Greater Than…, Between…, Top 10 Items…, A Date Occurring…, …). The caption
 *  comes from the draft's `dialogTitle`, which the command layer fills in. */
export const CF_QUICK_RULE_TEMPLATE =
  'conditionalFormatQuickRuleDialogTemplate';
export const cfQuickRuleTemplate: IDialogTemplate = {
  templateName: CF_QUICK_RULE_TEMPLATE,
  title: sr('greaterThan'),
  modal: true,
  content: [{ type: 'CfQuickRuleEditor' }],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.cancel}', buttonType: 'Cancel', closeAfterClick: true },
  ],
};

/** TASK 65 item 4: the Conditional Formatting Rules Manager. */
export const ruleManagerTemplate: IDialogTemplate = {
  templateName: 'ruleManagerDialogTemplate',
  title: sr('conditionalFormattingRulesManager'),
  modal: true,
  content: [{ type: 'RuleManagerEditor' }],
  buttons: [
    { text: '${res.ok}', buttonType: 'Ok', closeAfterClick: true },
    { text: '${res.close}', buttonType: 'Cancel', closeAfterClick: true },
    {
      text: '${res.apply}',
      closeAfterClick: false,
      click: (context) => {
        const ctx = buttonCtx(context);
        ctx.designer.refreshConditionalRuleManager();
        return false;
      },
    },
  ],
};
