import type React from 'react';
import { internals, type Worksheet } from './core-internals.ts';
import type { useDesigner } from './store.ts';
import { formulaBarText } from './formula-bar-text.ts';

export function formulaBarEditorBridge(
  d: ReturnType<typeof useDesigner>, sheetRef: React.RefObject<Worksheet>, formulaValue: string,
  setFormulaValue: React.Dispatch<React.SetStateAction<string>>, setEditing: React.Dispatch<React.SetStateAction<boolean>>,
) {
  const mirrorToEditor = (value: string, el: HTMLInputElement | HTMLTextAreaElement): void => {
    const s = sheetRef.current;
    if (s.isEditing?.()) {
      internals(s)._view()?.interaction?.updateFromFormulaBar?.(value, el, el.selectionStart ?? value.length);
      el.focus();
    } else {
      s.startEdit?.(false, value);
      internals(s)._view()?.interaction?.updateFromFormulaBar?.(value, el, el.selectionStart ?? value.length);
      el.focus();
    }
  };
  const commitFromBar = (event: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>, move: 'down' | 'right'): void => {
    const s = sheetRef.current;
    if (s.isEditing?.()) {
      // The editor is open (mirrored): commit through it (Enter in the bar commits + moves, trial t6).
      s.endEdit(false);
      const r = Math.max(0, s.getActiveRowIndex()), c = Math.max(0, s.getActiveColumnIndex());
      const targetRow = move === 'down' ? Math.min(r + 1, s.getRowCount() - 1) : r;
      const targetCol = move === 'right' ? Math.min(c + 1, s.getColumnCount() - 1) : c;
      const view = internals(s);
      if (view._userSetActiveCell) view._userSetActiveCell(targetRow, targetCol);
      else s.setActiveCell(targetRow, targetCol);
      d.invalidate();
    } else {
      d.commitFormula(formulaValue, move);
    }
    // A focused bar is skipped by the event refresh (core FormulaTextBox rule) — re-read now.
    setFormulaValue(formulaBarText(s, Math.max(0, s.getActiveRowIndex()), Math.max(0, s.getActiveColumnIndex())));
    setEditing(false);
    event.currentTarget.blur();
  };
  return { mirrorToEditor, commitFromBar };
}
