import { GC } from './generated/enums.ts';
import { parseEditText } from './sheet-cells.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionAbandonEditMethods = {
  commitFromFormulaBar(): void {
    if (this.endEdit()) this.navigate(1, 0);
  },
  /**
   * TASK 160 (measured on both sides, designer-compare 5197 probe `t160-editor.json`): a
   * workbook reseed (`fromJSON`) WHILE the cell editor is open DISCARDS the pending edit on
   * the trial — the editor closes with NO `EditEnd`/`CellChanged`/`ValueChanged` and the new
   * sheet keeps its serialised value. Ours used to keep the editor open, so the next action
   * committed the stale text into the NEW sheet (the TASK 138/140 battery leak: case N's
   * pending write landed in case N+1's event log). `Workbook.fromJSON` calls this before the
   * sheet teardown; like `endEdit(true)` it closes the editor, but announces nothing.
   */
  _abandonEditing(): void {
    this._dvPending = undefined; // TASK 160: a reseed also drops a pending data-validation preview
    if (!this.editing) return;
    const sheet = this.editing.sheet;
    this.hints.close();
    this.formulaLayer?.remove();
    this.formulaLayer = undefined;
    for (const layer of this.referenceLayers) layer.remove();
    this.referenceLayers = [];
    this.editing = undefined;
    this.pointReference = undefined;
    this.formulaBar = undefined;
    this.view.editor.style.display = 'none';
    if (this.editorContainer) this.editorContainer.style.display = 'none';
    sheet.editorStatusValue = GC.Spread.Sheets.EditorStatus.ready;
    this.focusKeyboard();
  },
  parseText(text: string, row: number, col: number): unknown {
    return parseEditText(this.view.sheet!, row, col, text);
  },
} satisfies ThisType<InteractionState>;
export interface InteractionAbandonEditApi {
  commitFromFormulaBar(): void;
  /**
   * TASK 160 (measured on both sides, designer-compare 5197 probe `t160-editor.json`): a
   * workbook reseed (`fromJSON`) WHILE the cell editor is open DISCARDS the pending edit on
   * the trial — the editor closes with NO `EditEnd`/`CellChanged`/`ValueChanged` and the new
   * sheet keeps its serialised value. Ours used to keep the editor open, so the next action
   * committed the stale text into the NEW sheet (the TASK 138/140 battery leak: case N's
   * pending write landed in case N+1's event log). `Workbook.fromJSON` calls this before the
   * sheet teardown; like `endEdit(true)` it closes the editor, but announces nothing.
   */
  _abandonEditing(): void;
}
