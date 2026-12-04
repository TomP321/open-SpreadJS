/**
 * Built-in command constants for `GC.Spread.Sheets.Commands` (TASK 44).
 *
 * The trial exposes each declared command name as a Command object
 * `{ canUndo, execute }` (contract: core d.ts `var <name>: { canUndo, execute }`).
 * The `canUndo` values below were read from the 19.2.5 trial page through the
 * public API (probe segment `cmd:canundo-all`, 2026-11-16); `execute` return
 * values were captured isolated per command on a fresh workbook
 * (probe segment `cmd:isolated`). The twelve trial-core names that the official
 * add-ons register (`DefineColumn`, `ModifyColumn`, `RemoveColumn`,
 * `ReportChartPreviewVisible`, `ReportCollapseButtonToggle`, `reportSheet*`)
 * run against our bundled TableSheet/ReportSheet implementations (TASK 99).
 *
 * Commands that the interactive view registers itself (navigation, selection,
 * editing, undo/redo, Delete key) are overridden by `interaction.ts` when a
 * view exists; the implementations here are the workbook-level (model)
 * defaults so `commandManager().execute({ cmd: ... })` works headless too.
 * The report-sheet names (`ReportChartPreviewVisible`,
 * `ReportCollapseButtonToggle`, `reportSheet*`) are the trial's Spread-Reports
 * add-on commands; our core bundles `ReportSheet`, so they run against report
 * sheets (like `DefineColumn` does for TableSheet) - TASK 99.
 */
import type { SweepCommand } from './command-sweep-type.ts';
import { axisFitCommands } from './command-builtins-axis-fit.ts';
import { editorStatusCommands } from './command-builtins-editor-status.ts';
import { classicCommentCommands } from './command-builtins-classic-comment.ts';
import { threadedCommentCommands } from './command-builtins-threaded-comment.ts';
import { autoSumCommands } from './command-builtins-auto-sum.ts';
import { clearCommands } from './command-builtins-clear.ts';
import { clearValuesCommands } from './command-builtins-clear-values.ts';
import { commitInputCommands } from './command-builtins-commit-input.ts';
import { copyCommands } from './command-builtins-copy.ts';
import { tableSheetCommands } from './command-builtins-table-sheet.ts';
import { floatingDeleteCopyCommands } from './command-builtins-floating-delete-copy.ts';
import { dragDropCommands } from './command-builtins-drag-drop.ts';
import { editCellCommands } from './command-builtins-edit-cell.ts';
import { outlineExpandCommands } from './command-builtins-outline-expand.ts';
import { fillCommands } from './command-builtins-fill.ts';
import { floatingMoveCommands } from './command-builtins-floating-move.ts';
import { moveCellCommands } from './command-builtins-move-cell.ts';
import { navigationCommands } from './command-builtins-navigation.ts';
import { editorOpenCommands } from './command-builtins-editor-open.ts';
import { outlineAddCommands } from './command-builtins-outline-add.ts';
import { pasteCommands } from './command-builtins-paste.ts';
import { redoCommands } from './command-builtins-redo.ts';
import { outlineRemoveCommands } from './command-builtins-outline-remove.ts';
import { renameSheetCommands } from './command-builtins-rename-sheet.ts';
import { reportDisplayCommands } from './command-builtins-report-display.ts';
import { reportRecordsCommands } from './command-builtins-report-records.ts';
import { reportActionsCommands } from './command-builtins-report-actions.ts';
import { resizeColumnCommands } from './command-builtins-resize-column.ts';
import { resizeFloatingCommands } from './command-builtins-resize-floating.ts';
import { resizeRowCommands } from './command-builtins-resize-row.ts';
import { selectionCommands } from './command-builtins-selection.ts';
import { splitResizeCommands } from './command-builtins-split-resize.ts';
import { startEditCommands } from './command-builtins-start-edit.ts';
import { tableDeleteCommands } from './command-builtins-table-delete.ts';
import { tableInsertCommands } from './command-builtins-table-insert.ts';
import { undoZoomCommands } from './command-builtins-undo-zoom.ts';
export type { SweepCommand } from './command-sweep-type.ts';
export { sameCommittedValue } from './command-edit-value.ts';

export const commandConstants: Record<string, SweepCommand> = {
  ...axisFitCommands,
  ...editorStatusCommands,
  ...classicCommentCommands,
  ...threadedCommentCommands,
  ...autoSumCommands,
  ...clearCommands,
  ...clearValuesCommands,
  ...commitInputCommands,
  ...copyCommands,
  ...tableSheetCommands,
  ...floatingDeleteCopyCommands,
  ...dragDropCommands,
  ...editCellCommands,
  ...outlineExpandCommands,
  ...fillCommands,
  ...floatingMoveCommands,
  ...moveCellCommands,
  ...navigationCommands,
  ...editorOpenCommands,
  ...outlineAddCommands,
  ...pasteCommands,
  ...redoCommands,
  ...outlineRemoveCommands,
  ...renameSheetCommands,
  ...reportDisplayCommands,
  ...reportRecordsCommands,
  ...reportActionsCommands,
  ...resizeColumnCommands,
  ...resizeFloatingCommands,
  ...resizeRowCommands,
  ...selectionCommands,
  ...splitResizeCommands,
  ...startEditCommands,
  ...tableDeleteCommands,
  ...tableInsertCommands,
  ...undoZoomCommands,
};
