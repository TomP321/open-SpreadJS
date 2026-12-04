/* TASK 109 — the quick dialogs behind the Conditional Format gallery items.
 *
 * The trial does NOT reuse the "New Formatting Rule" dialog for these menu items:
 * each one opens its own small modal (measured black-box on the running v19 trial:
 * 460x159 for "Greater Than", 681x159 for "Between", 419x156 for "A Date
 * Occurring", 442x156 for "Top 10 Items", …). The dialog is one question line,
 * the value editor(s), a small live preview of the chosen format, the "with"
 * combo of preset styles and OK/Cancel; the rule only appears when OK is clicked.
 * Only the trial's wording and geometry are reproduced — the markup, CSS and the
 * preset preview are our own. */
export type { QuickStylePreset } from './cf-quick-specs.ts';
export { CF_QUICK_STYLES } from './cf-quick-specs.ts';
export { CF_QUICK_CUSTOM_INDEX } from './cf-quick-specs.ts';
export type { QuickRuleKind } from './cf-quick-specs.ts';
export { CF_DATE_OCCURRING_OPTIONS } from './cf-quick-specs.ts';
export { CF_QUICK_SPECS } from './cf-quick-specs.ts';
export { quickRuleKind } from './cf-quick-specs.ts';
export { quickRuleData } from './cf-quick-specs.ts';
export { CfQuickRuleBody } from './CfQuickRuleBody.tsx';
