import { GeneralFormatter } from '../formatter.ts';
import { FormulaTextBox } from './formula-text-box.ts';
import { type FormulaTextBoxState } from './formula-text-box-state.ts';

export function formulaTextBoxRefresh(receiver: FormulaTextBox, ignoreEditing = false): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as FormulaTextBoxState;
    if (!state.wb || !state.input || !ignoreEditing && document.activeElement === state.input) return;
    const s = state.wb.getActiveSheet(), row = s.getActiveRowIndex(), col = s.getActiveColumnIndex();
    const formula = s.getFormula(row, col), array = s._arrayFormula(row, col);
    // TASK 91: formula cells keep the leading `=`; array formulas get the trial's `{=...}` braces.
    // Non-formula cells show the trial's bar text: the `General` text of the VALUE (the trial
    // shows `396.5` in the bar even when the cell format is `#,##0.00`), not the formatted text.
    const general = new GeneralFormatter('General').format(s.getValue(row, col));
    state.text(formula ? `${array ? '{' : ''}=${formula}${array ? '}' : ''}` : general === '' ? s.getText(row, col) : general);
  }

export function formulaTextBoxKey(receiver: FormulaTextBox, event: KeyboardEvent): void {
  // Internal view of the original receiver; private fields and prototype methods remain on it.
  const state = receiver as unknown as FormulaTextBoxState;
    if (event.key === 'Escape') { event.preventDefault(); state.wb?.getActiveSheet().endEdit(true); state.hints?.close(); state.refresh(true); state.wb?.focus(); return; }
    if (state.hints?.key(event)) return;
    if (event.key === 'Enter' && !event.altKey) {
      event.preventDefault(); if (!state.wb) return;
      const sheet = state.wb.getActiveSheet(), row = sheet.getActiveRowIndex(), col = sheet.getActiveColumnIndex(), text = state.text();
      if (sheet.isEditing()) sheet._view()?.interaction.commitFromFormulaBar();
      else state.wb.commandManager().execute({ cmd: 'editCell', row, col, sheetName: sheet.name(), newValue: text.startsWith('=') ? text : new GeneralFormatter().parse(text), editText: text });
      state.hints?.close(); state.wb.focus(); state.refresh(true);
    }
  }
