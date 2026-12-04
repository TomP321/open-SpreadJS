/* Conditional formatting dialogs (the Format > Conditional Format gallery footers
 * and the New/Manage Rules ribbon buttons). Structure measured black-box on the
 * running v19 trial (docs/STATUS.md, TASK 65):
 *  - "New Formatting Rule" — 430 x 390 dialog: a "Select a Rule Type:" list with
 *    the seven rule kinds (24 px rows, same list control as the table-style
 *    dialog), an "Edit the Rule Description:" area that shows the editor of the
 *    selected kind, and the OK/Cancel footer. The Format... button inside the
 *    editors opens the Format Cells dialog through the style bridge, so the draft
 *    lives on the designer and the dialog re-opens with it (one dialog at a time).
 *  - "Conditional Formatting Rules Manager" — the rule list of the active sheet
 *    (`conditionalFormats.getRules()`), one row per rule with a Stop-If-True
 *    checkbox, the rule description, the `applies to` range and a preview swatch;
 *    New Rule.../Edit Rule.../Duplicate/Delete buttons and OK/Cancel.
 * Every widget is our own markup/CSS; only the functional labels of the product
 * contract are reproduced. */
export { CF_RULE_TYPES } from './cf-rule-catalog.ts';
export { CF_VALUE_FORMATS } from './cf-rule-catalog.ts';
export { CF_OPERATORS } from './cf-rule-catalog.ts';
export { CF_SCALE_TYPES } from './cf-rule-catalog.ts';
export { CF_SCALE_TYPE_OPTIONS } from './cf-rule-catalog.ts';
export { SCALE_COLORS } from './cf-rule-catalog.ts';
export { CF_ICON_SETS } from './cf-rule-catalog.ts';
export type { RuleRow } from './cf-rule-row.ts';
export { NewFormattingRuleBody } from './NewFormattingRuleBody.tsx';
export { cfStateLabel } from './cf-state-label.ts';
export { RuleManagerBody } from './RuleManagerBody.tsx';
