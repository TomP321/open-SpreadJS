import { builtinHintNames } from './formula-hints.ts';
import type { FormulaEditor } from './formula-panel.ts';
import { type FormulaEditorState } from './formula-panel-state.ts';

export function formulaEditorOpenHints(receiver: FormulaEditor): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as FormulaEditorState;
    if (state.hints || !state.wb) return;
    const list = document.createElement('ul');
    list.className = 'opensheets-formula-panel-hints';
    const names = [...builtinHintNames(), ...state.wb._formulaFunctionNames(state.wb.getActiveSheet())];
    for (const name of names.slice(0, 40)) {
      const item = document.createElement('li');
      item.textContent = name;
      list.appendChild(item);
    }
    state.panel.appendChild(list);
    state.hints = list;
  }

export function formulaEditorCloseHints(receiver: FormulaEditor): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as FormulaEditorState;
    state.hints?.remove();
    state.hints = undefined;
  }

export function formulaEditorShowHintsLive(receiver: FormulaEditor): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as FormulaEditorState;
    if (state.input.value.startsWith('=')) state.openHints();
    else state.closeHints();
  }

export function formulaEditorExitEdit(receiver: FormulaEditor): void {
  // Internal view of the original receiver; private state and prototype members stay on the class.
  const state = receiver as unknown as FormulaEditorState;
    const sheet = state.wb?.getActiveSheet();
    if (sheet?.isEditing()) sheet.endEdit();
    state.input.blur();
    state.closeHints();
    state.refresh();
  }
