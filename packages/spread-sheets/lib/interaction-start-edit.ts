import { Events } from './events.ts';
import type { MaskOptions } from './features/input-mask.ts';
import { applyMask } from './features/input-mask.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionStartEditMethods = {
  /**
   * TASK 158 (battery `protect_locked`): the hook the Designer installs for the trial's
   * protected-sheet box. The per-view hook is tried first, then the Designer's workbook-level
   * one — sheets added or renamed after the last event binding have a fresh view that carries
   * no hook, and the trial alerts on those too (v6 re-run: `addSheet` + protect → silent ours).
   */
  _protectedCellAlert(): void {
    const viewHook = this.view.protectedCellAlert;
    if (viewHook) {
      viewHook();
      return;
    }
    // The Designer installs this optional extension outside the workbook type contract.
    const hooks = (
      this.view.workbook as unknown as {
        _hooks?: { protectedCellAlert?: () => void };
      }
    )._hooks;
    hooks?.protectedCellAlert?.();
  },
  startEdit(selectAll = false, defaultText?: string): void {
    const s = this.view.sheet;
    this.closeValidationDropdown();
    const editRow = s?.getActiveRowIndex() ?? 0,
      editCol = s?.getActiveColumnIndex() ?? 0;
    if (!s || this.editing) return;
    if (!s._isEditableCell(editRow, editCol)) {
      // TASK 158 (battery `protect_locked`): the trial answers a blocked edit on a protected
      // sheet with its "…cell or chart you're trying to change is on a protected sheet…" box;
      // the Designer installs the hook (same pattern as the tab-rename alert).
      this._protectedCellAlert();
      return;
    }
    const row = editRow,
      col = editCol,
      info = { ...this.info({ row, col }), cancel: false };
    s._emit(Events.EditStarting, info);
    if (info.cancel) return;
    const editor = this.view.editor;
    this.editing = {
      sheet: s,
      row,
      col,
      oldValue: s.getValue(row, col),
      enter: defaultText !== undefined,
    };
    this.pointReference = undefined;
    switch (true) {
      case defaultText !== undefined && defaultText !== null:
        editor.value = defaultText;
        break;
      case !!s.getFormula(row, col):
        editor.value = '=' + s.getFormula(row, col);
        break;
      case s.getValue(row, col) instanceof Date:
        editor.value = s.getText(row, col);
        break;
      default:
        editor.value = String(s.getValue(row, col) ?? '');
    }
    // The open style property record stores the input-mask configuration.
    const mask = s.getActualStyle(row, col).mask as MaskOptions | undefined;
    if (mask?.pattern) editor.value = applyMask(editor.value, mask, true);
    editor.style.display = 'block';
    this.positionEditor();
    editor.focus();
    if (selectAll) editor.select();
    else editor.setSelectionRange(editor.value.length, editor.value.length);
    s._emit('EditStarted', {
      ...this.info({ row, col }),
      editMode: defaultText === undefined ? 'Edit' : 'Enter',
    });
    s._emit(Events.EditChange, {
      sheet: s,
      sheetName: s.name(),
      row,
      col,
      editingText: editor.value,
    });
    s._emit(Events.EditorStatusChanged, {
      sheet: s,
      sheetName: s.name(),
      oldStatus: 0,
      newStatus: 2,
    });
  },
  updateFromFormulaBar(value: string, input: HTMLElement, caret: number): void {
    if (!this.editing) return;
    this.formulaBar = input;
    this.view.editor.value = value;
    this.view.editor.setSelectionRange(caret, caret);
    this.positionEditor();
    this.hints.close();
    const edit = this.editing;
    edit.sheet._emit(Events.EditChange, {
      sheet: edit.sheet,
      sheetName: edit.sheet.name(),
      row: edit.row,
      col: edit.col,
      editingText: value,
    });
  },
} satisfies ThisType<InteractionState>;
export interface InteractionStartEditApi {
  startEdit(selectAll?: boolean, defaultText?: string): void;
  updateFromFormulaBar(value: string, input: HTMLElement, caret: number): void;
}
