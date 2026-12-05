import { Events } from './events.ts';
import type { Worksheet } from './worksheet.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionValidationRetryMethods = {
  /** Alert dialog answer from the sheet layer (Designer): OK = stay in edit with the text selected. */
  validationRetry(): void {
    const pending = this._dvPending;
    if (pending) {
      // TASK 160 (trial probe, alert OK): the previewed value is RESTORED silently (no events)
      // and the editor reopens with the rejected text selected.
      this._dvPending = undefined;
      this._dvRestore(pending);
      if (!this.editing) {
        const { sheet, row, col, text } = pending;
        this.editing = {
          sheet,
          row,
          col,
          oldValue: sheet.getValue(row, col),
          enter: false,
        };
        const editor = this.view.editor;
        editor.value = text;
        editor.style.display = 'block';
        this.positionEditor();
        editor.select();
        editor.focus();
        this.view.schedule();
      }
      return;
    }
    const edit = this.editing;
    if (!edit) return;
    this.view.editor.select();
    this.view.editor.focus();
    // The formula bar lost focus with the dialog; replay the current text so it shows the edit again.
    edit.sheet._emit(Events.EditChange, {
      sheet: edit.sheet,
      sheetName: edit.sheet.name(),
      row: edit.row,
      col: edit.col,
      editingText: this.view.editor.value,
    });
  },
  /** Alert dialog answer: Cancel = discard the typed text and close the editor (old value kept). */
  validationCancel(): void {
    const pending = this._dvPending;
    if (pending) {
      // TASK 160 (trial probe, alert Cancel): the previewed value is rolled back with NO event.
      this._dvPending = undefined;
      this._dvRestore(pending);
      return;
    }
    if (this.editing) this.endEdit(true);
  },
  /** TASK 160: undo a data-validation preview write silently (suspendEvent DROPS, never queues). */
  _dvRestore(pending: {
    sheet: Worksheet;
    row: number;
    col: number;
    previous: { value: unknown; formula: string | null };
  }): void {
    const { sheet, row, col, previous } = pending;
    sheet.suspendEvent();
    try {
      sheet.setFormula(row, col, null);
      if (previous.formula !== null && previous.formula !== undefined) {
        sheet.setFormula(row, col, previous.formula);
        sheet._setCalculatedValue(row, col, previous.value);
      } else {
        sheet.setValue(row, col, previous.value ?? null);
      }
    } finally {
      sheet.resumeEvent();
    }
    this.view.schedule();
  },
} satisfies ThisType<InteractionState>;
export interface InteractionValidationRetryApi {
  /** Alert dialog answer from the sheet layer (Designer): OK = stay in edit with the text selected. */
  validationRetry(): void;
  /** Alert dialog answer: Cancel = discard the typed text and close the editor (old value kept). */
  validationCancel(): void;
}
