import type React from 'react';
import { internals, type Worksheet } from './core-internals.ts';
import type { useDesigner } from './store.ts';
import { formulaBarText } from './formula-bar-text.ts';

export function formulaBarEditorBridge(
  designer: ReturnType<typeof useDesigner>,
  sheetRef: React.RefObject<Worksheet>,
  formulaValue: string,
  setFormulaValue: React.Dispatch<React.SetStateAction<string>>,
  setEditing: React.Dispatch<React.SetStateAction<boolean>>,
) {
  const mirrorToEditor = (
    value: string,
    editor: HTMLInputElement | HTMLTextAreaElement,
  ): void => {
    const sheet = sheetRef.current;
    if (sheet.isEditing?.()) {
      internals(sheet)
        ._view()
        ?.interaction?.updateFromFormulaBar?.(
          value,
          editor,
          editor.selectionStart ?? value.length,
        );
      editor.focus();
    } else {
      sheet.startEdit?.(false, value);
      internals(sheet)
        ._view()
        ?.interaction?.updateFromFormulaBar?.(
          value,
          editor,
          editor.selectionStart ?? value.length,
        );
      editor.focus();
    }
  };
  const commitFromBar = (
    event: React.KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>,
    move: 'down' | 'right',
  ): void => {
    const sheet = sheetRef.current;
    if (sheet.isEditing?.()) {
      // The editor is open (mirrored): commit through it (Enter in the bar commits + moves, trial t6).
      sheet.endEdit(false);
      const row = Math.max(0, sheet.getActiveRowIndex()),
        column = Math.max(0, sheet.getActiveColumnIndex());
      const targetRow =
        move === 'down' ? Math.min(row + 1, sheet.getRowCount() - 1) : row;
      const targetCol =
        move === 'right'
          ? Math.min(column + 1, sheet.getColumnCount() - 1)
          : column;
      const view = internals(sheet);
      if (view._userSetActiveCell)
        view._userSetActiveCell(targetRow, targetCol);
      else sheet.setActiveCell(targetRow, targetCol);
      designer.invalidate();
    } else {
      designer.commitFormula(formulaValue, move);
    }
    // A focused bar is skipped by the event refresh (core FormulaTextBox rule) — re-read now.
    setFormulaValue(
      formulaBarText(
        sheet,
        Math.max(0, sheet.getActiveRowIndex()),
        Math.max(0, sheet.getActiveColumnIndex()),
      ),
    );
    setEditing(false);
    event.currentTarget.blur();
  };
  return { mirrorToEditor, commitFromBar };
}
