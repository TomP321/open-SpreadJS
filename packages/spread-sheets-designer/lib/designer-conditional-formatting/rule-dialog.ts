import type { DesignerApi as Designer, DialogData } from '../designer-api.ts';
import type { ConditionalRuleDraft } from './types.ts';
import { RULE_TEMPLATE, QUICK_TEMPLATE } from './templates.ts';
import { applyQuickConditionalRule } from './apply-quick-rule.ts';
import { applyConditionalRule } from './apply-rule.ts';
import { showRuleManagerDialog } from './manager-dialog.ts';
import type { QuickRuleKind } from '../dialogs/CfQuickRuleDialog.tsx';
import { quickRuleData } from '../dialogs/CfQuickRuleDialog.tsx';

const presets: Record<string, Record<string, unknown>> = {
  style: { type: 0, valueFormat: '2-Color Scale' },
  contain: { type: 1, valueFormat: 'Style', operator: 6 },
  topBottom: { type: 2, isTop: true, rank: 10 },
  dataBar: { type: 0, valueFormat: 'Data Bar' },
  colorScale: { type: 0, valueFormat: '2-Color Scale' },
  iconSet: { type: 0, valueFormat: 'Icon Sets' },
};

/** Opens the New Formatting Rule dialog for one of the gallery entry points. */
export function showNewFormattingRule(designer: Designer, preset?: string, options?: { editing?: number; data?: DialogData; returnToManager?: boolean }): void {
  const draft: ConditionalRuleDraft = {
    data: options?.data ?? { ...presets[preset ?? 'style'] },
    editing: options?.editing,
    returnToManager: options?.returnToManager ?? false,
  };
  designer._conditionalRuleDraft = draft;
  openRuleDraft(designer, draft);
}

/** Shows the dialog the draft belongs to (the full rule dialog or the TASK 109 quick
 *  dialog) and commits the rule it produces. */
export function openRuleDraft(designer: Designer, draft: ConditionalRuleDraft): void {
  const template = draft.template ?? RULE_TEMPLATE;
  const commit = (submitted: unknown): void => {
    const current = designer._conditionalRuleDraft;
    designer._conditionalRuleDraft = undefined;
    const data = submitted as DialogData;
    if (current?.template === QUICK_TEMPLATE) applyQuickConditionalRule(designer, data);
    else applyConditionalRule(designer, data, current?.editing);
    if (current?.returnToManager) showRuleManagerDialog(designer);
  };
  const abort = (): void => {
    const current = designer._conditionalRuleDraft;
    designer._conditionalRuleDraft = undefined;
    if (current?.returnToManager) showRuleManagerDialog(designer);
  };
  designer.showDialog(template, draft.data, commit, abort);
}

/** TASK 109: the small dialog behind one Highlight Cells Rules / Top 10 Items menu
 *  item. The trial shows it instead of the full rule dialog and writes the rule on OK. */
export function showQuickConditionalRule(designer: Designer, kind: QuickRuleKind): void {
  const draft: ConditionalRuleDraft = {
    data: quickRuleData(kind), editing: undefined, returnToManager: false, template: QUICK_TEMPLATE,
  };
  designer._conditionalRuleDraft = draft;
  openRuleDraft(designer, draft);
}
