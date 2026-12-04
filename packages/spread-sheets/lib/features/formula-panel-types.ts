// GC.Spread.Sheets.FormulaPanel — FormulaEditor control (TASK 44 item 3).
// Contract: core d.ts `FormulaPanel` namespace (FormulaEditor class,
// IFormulaEditorOptions, findControl, the six Commands).
// NOTE (recorded in docs/STATUS.md): the official CORE runtime does not ship
// this namespace (probe `fp:shape`: `GC.Spread.Sheets.FormulaPanel` is undefined
// in the trial page — it is only provided by a formula-panel add-on, which is
// not installed in apps/compare). The behaviour below is therefore derived from
// the public d.ts contract and mirrors the sibling controls (FormulaTextBox,
// NameBox, StatusBar) that we have trial-verified; DOM classes are our own.
import type { FormulaEditor } from './formula-panel.ts';

export interface FormulaEditorOptions {
  tabSize?: number;
  formatWidthLimit?: number | 'auto';
}

// Preserve the public command type alias; changing to an interface would change augmentation semantics.
export type FormulaEditorCommand = { execute(context: FormulaEditor): unknown };
