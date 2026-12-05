/* Openers for the conditional-formatting dialogs (TASK 65 item 4). One "New
 * Formatting Rule" dialog serves every gallery footer; the command picks the
 * pre-selected rule type like the trial does:
 *   Highlight Cells Rules > More Rules...      -> "Format only cells that contain"
 *   Top/Bottom Rules    > More Rules...        -> "Format only top or bottom..."
 *   More Data Bar / Color Scale / Icon Set     -> "Format all cells based on their values"
 *                                                with that Format kind pre-selected
 *   New Rule...                                -> the first kind
 *   Manage Rules...                            -> the rules manager
 * Rules are created through the public `sheet.conditionalFormats.add*` API with a
 * `GC.Spread.Sheets.Style` built from the Format Cells dialog's record. Like the
 * trial's dialog the changes commit immediately (each dialog closes on OK). */
export type {
  ConditionalRuleKind,
  ConditionalRuleDraft,
} from './designer-conditional-formatting/types.ts';
export {
  showNewFormattingRule,
  showQuickConditionalRule,
} from './designer-conditional-formatting/rule-dialog.ts';
export {
  showRuleManagerDialog,
  refreshConditionalRuleManager,
} from './designer-conditional-formatting/manager-dialog.ts';
export {
  cfEnums,
  cfRuleTypes,
} from './designer-conditional-formatting/rule-access.ts';
export { applyConditionalRule } from './designer-conditional-formatting/apply-rule.ts';
export { applyQuickConditionalRule } from './designer-conditional-formatting/apply-quick-rule.ts';
export {
  pickConditionalQuickRuleStyle,
  editConditionalRuleStyle,
} from './designer-conditional-formatting/format-picker.ts';
export { conditionalRuleDescription } from './designer-conditional-formatting/rule-description.ts';
export { conditionalRuleRows } from './designer-conditional-formatting/manager-rows.ts';
export {
  moveConditionalRule,
  deleteConditionalRule,
  toggleConditionalRuleStop,
  duplicateConditionalRule,
} from './designer-conditional-formatting/manager-actions.ts';
export {
  editConditionalRule,
  newConditionalRule,
} from './designer-conditional-formatting/edit-rule.ts';
export type { QuickRuleKind } from './dialogs/CfQuickRuleDialog.tsx';
