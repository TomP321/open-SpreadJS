import { TemplateNames } from '../names-generated.ts';
import { CF_QUICK_RULE_TEMPLATE } from '../dialogs/extra-templates.ts';

export const RULE_TEMPLATE =
  TemplateNames.NewFormattingRuleDialogTemplate ??
  'newFormattingRuleDialogTemplate';
export const MANAGER_TEMPLATE = 'ruleManagerDialogTemplate';
export const FORMAT_TEMPLATE =
  TemplateNames.FormatDialogTemplate ?? 'formatDialogTemplate';
/* TASK 109: the Conditional Format quick-rule dialog (our own template name). */
export const QUICK_TEMPLATE = CF_QUICK_RULE_TEMPLATE;
