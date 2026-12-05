import { type Workbook } from '../workbook.ts';
import { GeneralFormatter } from '../formatter.ts';
import { Events } from '../events.ts';
import type { FormulaEditor } from './formula-panel.ts';
import { type FormulaEditorState } from './formula-panel-state.ts';

export function formulaEditorAttach(
  receiver: FormulaEditor,
  workbook: Workbook,
): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as FormulaEditorState;
  state.detachEvents();
  state.wb = workbook;
  // TASK 137 (measured on the official trial): the panel follows the active cell — user
  // selections come via `SelectionChanged`, a programmatic `setActiveCell` only announces the
  // runtime-internal `EnterCellInternal`, and a programmatic `setSelection` announces neither,
  // which is exactly what the official formula bar ignores.
  for (const event of [
    Events.SelectionChanged,
    Events.ActiveSheetChanged,
    Events.ValueChanged,
    Events.EnterCellInternal,
  ])
    workbook.bind(event, state.bound);
  state.refresh();
}

export function formulaEditorDetachEvents(receiver: FormulaEditor): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as FormulaEditorState;
  if (!state.wb) return;
  for (const event of [
    Events.SelectionChanged,
    Events.ActiveSheetChanged,
    Events.ValueChanged,
    Events.EnterCellInternal,
  ])
    state.wb.unbind(event, state.bound);
  state.wb = undefined;
}

export function formulaEditorRefresh(receiver: FormulaEditor): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as FormulaEditorState;
  if (!state.wb) return;
  const sheet = state.wb.getActiveSheet();
  state.readCell(sheet.getActiveRowIndex(), sheet.getActiveColumnIndex());
}

export function formulaEditorReadCell(
  receiver: FormulaEditor,
  row: number,
  col: number,
): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as FormulaEditorState;
  if (!state.wb) return;
  const sheet = state.wb.getActiveSheet();
  const formula = sheet.getFormula(row, col);
  state.text(formula ? '=' + formula : sheet.getText(row, col));
}

export function formulaEditorCommitToActiveCell(receiver: FormulaEditor): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as FormulaEditorState;
  if (!state.wb) return;
  const sheet = state.wb.getActiveSheet();
  const row = sheet.getActiveRowIndex(),
    col = sheet.getActiveColumnIndex();
  const value = state.text();
  state.wb.commandManager().execute({
    cmd: 'editCell',
    row,
    col,
    sheetName: sheet.name(),
    newValue: value.startsWith('=')
      ? value
      : new GeneralFormatter().parse(value),
    editText: value,
  });
}
