/* The Designer's undo plumbing: the workbook command-manager bridges the
 * designer registers ('__designerUndoable' and '__designerFormulaCommit'),
 * the per-sheet key registry they share, and the run/commit/restore helpers
 * the command routing uses. The class methods are thin wrappers around these
 * functions. */
export {
  runUndoable,
  applyUndoableAction,
  restoreUndoable,
} from './designer-undo/undo-actions.ts';
export { installUndoBridge } from './designer-undo/undo-bridge.ts';
export { undoSheetKey } from './designer-undo/sheet-key.ts';
export { installFormulaCommit } from './designer-undo/formula-bridge.ts';
export { commitFormula } from './designer-undo/commit-formula.ts';
