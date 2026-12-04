

/** One rule row of the manager (`sheet.conditionalFormats.getRules()`). */
export interface RuleRow {
  index: number;
  /** The public `RuleType` number of the rule. */
  ruleType: number;
  /** One-line description like the trial's list column. */
  description: string;
  /** A1 text of the rule's ranges. */
  appliesTo: string;
  stopIfTrue: boolean;
  /** The rule's style record (undefined for data bar/scale/icon rules). */
  style?: Record<string, unknown>;
  /** The rule kind key the editors use (to re-open the editor on Edit). */
  kind: string;
}
