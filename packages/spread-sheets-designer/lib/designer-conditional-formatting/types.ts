import type { DialogData } from '../designer-api.ts';

/** The kind the editor and the manager speak about a rule with. */
export type ConditionalRuleKind =
  | 'style'
  | 'dataBar'
  | 'colorScale'
  | 'iconSet'
  | 'cellValue'
  | 'top10'
  | 'average'
  | 'unique'
  | 'formula'
  | 'state';

/** The dialog draft, kept on the designer across the Format... round-trip. */
export interface ConditionalRuleDraft {
  data: DialogData;
  /** The manager row being edited (undefined for a brand-new rule). */
  editing: number | undefined;
  /** Back to the manager after the rule dialog closes (Edit/Duplicate flow). */
  returnToManager: boolean;
  /** TASK 109: the dialog the draft belongs to (the full rule dialog by default,
   *  the quick-rule dialog for the Highlight Cells / Top 10 gallery items). */
  template?: string;
}
