import { CF_QUICK_RULE_TEMPLATE } from './conditional-rule-templates.ts';
import { newRuleFrameKey } from './cf-new-rule-sizes.ts';

/** What picks the frame size within one template: the active tab, the quick-rule kind or the New Rule variant. */
export function frameKeyFor(
  templateName: string,
  data: Record<string, unknown>,
  activeTab?: string,
): string | undefined {
  if (templateName === CF_QUICK_RULE_TEMPLATE) return String(data.kind ?? '');
  if (templateName === 'newFormattingRuleDialogTemplate')
    return newRuleFrameKey(data);
  if (templateName.startsWith('textToColumnDialogWizard'))
    return String(data.step ?? 1);
  return activeTab;
}
