import { type FormulaEditorCommand } from './formula-panel-types.ts';
import type { FormulaEditor } from './formula-panel.ts';

/**
 * The command methods live on `FormulaEditor` but are private to the class, so the
 * command objects reach them through this single, documented module seam.
 */
interface FormulaEditorCommandTarget {
  closeHints(): void;
  commitToActiveCell(): void;
  exitEdit(): void;
  openHints(): void;
  toggleReferences(): void;
}

const commandTarget = (editor: FormulaEditor): FormulaEditorCommandTarget =>
  editor as unknown as FormulaEditorCommandTarget;

/** Trial-declared command objects (`GC.Spread.Sheets.FormulaPanel.Commands`). */
export const Commands: Record<
  | 'closeHints'
  | 'commitContentToActiveCell'
  | 'exitEdit'
  | 'formatDocument'
  | 'showHints'
  | 'toggleAbsoluteRelativeReferences',
  FormulaEditorCommand
> = {
  closeHints: { execute: (editor) => commandTarget(editor).closeHints() },
  commitContentToActiveCell: {
    execute: (editor) => commandTarget(editor).commitToActiveCell(),
  },
  exitEdit: { execute: (editor) => commandTarget(editor).exitEdit() },
  formatDocument: { execute: (editor) => editor.format() },
  showHints: { execute: (editor) => commandTarget(editor).openHints() },
  toggleAbsoluteRelativeReferences: {
    execute: (editor) => commandTarget(editor).toggleReferences(),
  },
};
