import { Events } from './events.ts';
import { closeFormulaParentheses } from './features/formula-point.ts';
import { sameCommittedValue } from './command-constants.ts';
import type { CommandOptions } from './commands.ts';
import { GC } from './generated/enums.ts';
import { FormulaParseError } from './calc/errors.ts';
import type { InteractionState } from './interaction-state.ts';
export const interactionEndEditMethods = {
  endEdit(ignoreValueChange = false): boolean {
    const edit = this.editing;
    if (!edit) return true;
    const { sheet, row, col } = edit,
      text = this.view.editor.value;
    const info = {
      sheet,
      sheetName: sheet.name(),
      row,
      col,
      editor: this.view.editor,
      editingText: text,
      cancel: false,
      isCancel: ignoreValueChange,
    };
    sheet._emit(Events.EditEnding, info);
    if (info.cancel && !ignoreValueChange) return false;
    // TASK 138 (`e-f2-esc`/`e-type-cancel-esc`/`f-shift-f2-commit`, Windows): the trial announces
    // `EditEnd` for a CANCELLED edit as well — Escape closing the editor fires it with the cell.
    sheet._emit(Events.EditEnd, { sheet, sheetName: sheet.name(), row, col });
    if (!ignoreValueChange) {
      // TASK 138 (`e-type-commit-enter`, Windows): the trial's commit announces `EditEnd`
      // (the runtime name, present in its Events enum) BEFORE the value events of the write.
      const value = text.startsWith('=')
        ? closeFormulaParentheses(text)
        : this.parseText(text, row, col);
      // TASK 112 behaviour relocated by TASK 139 (battery `g1.editCell_sameValue`: the trial's
      // COMMAND level records even an identical re-commit — the suppression is the trial editor's
      // own pre-check; battery `ui.type_enter_same`: official `after.dJson []` with `um.undoLen 0`):
      // an unchanged commit closes the editor without dispatching `editCell`.
      const unchangedCommit = sameCommittedValue(
        {
          value: sheet.getValue(row, col),
          formula: sheet.getFormula(row, col),
        },
        value,
      );
      if (!unchangedCommit) {
        // TASK 138 (`e-type-*-commit`, `ui.type_enter`): `editText` carries the committed text, from
        // which the trial derives the cell's automatic-format marker.
        const options: CommandOptions = {
          cmd: 'editCell',
          sheetName: sheet.name(),
          row,
          col,
          newValue: value,
          editText: text,
        };
        try {
          const ok = this.view.workbook.commandManager().execute(options);
          // TASK 108: a Stop/Warning validation rejection keeps the editor open; the Designer
          // shows the alert and calls validationRetry()/validationCancel() afterwards.
          if (!ok && options._validationRejected) {
            // TASK 160 (both-sides probe): the trial instead COMMITS the parsed value first — the
            // cell shows it, getValue/getText answer it, dependents recompute — but the write is
            // silent (no CellChanged/ValueChanged/RangeChanged, no undo entry), then the editor
            // closes (status Ready, no EditEnded — matching the trial's [EditEnd, ValidationError]
            // sequence) and the Designer raises the alert. validationRetry/validationCancel undo
            // the preview.
            const previous = {
              value: sheet.getValue(row, col),
              formula: sheet.getFormula(row, col),
            };
            this._dvPending = { sheet, row, col, text, previous };
            sheet.suspendEvent();
            try {
              if (previous.formula !== null) sheet.setFormula(row, col, null);
              sheet.setValue(row, col, value);
            } finally {
              sheet.resumeEvent();
            }
            this.hints.close();
            this.formulaLayer?.remove();
            this.formulaLayer = undefined;
            for (const layer of this.referenceLayers) layer.remove();
            this.referenceLayers = [];
            this.editing = undefined;
            this.pointReference = undefined;
            this.formulaBar = undefined;
            this.view.editor.style.display = 'none';
            if (this.editorContainer)
              this.editorContainer.style.display = 'none';
            sheet.editorStatusValue = GC.Spread.Sheets.EditorStatus.ready;
            this.view.schedule();
            return false;
          }
        } catch (error) {
          if (error instanceof FormulaParseError) return false;
          throw error;
        }
      }
      if (text.startsWith('='))
        sheet._emit(Events.UserFormulaEntered, {
          ...info,
          formula: text.slice(1),
        });
    }
    if (this.view.sheet !== sheet)
      this.view.workbook.setActiveSheet(sheet.name());
    this.view.editor.style.opacity = '1';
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
    this.focusKeyboard();
    // The grid commits (Enter/Tab and the formula bar's commitFromFormulaBar) run without going
    // through sheet.endEdit(); return the sheet's editor status to `ready` here so isEditing()
    // reflects the closed editor.
    sheet.editorStatusValue = GC.Spread.Sheets.EditorStatus.ready;
    sheet._emit(Events.EditEnded, {
      ...info,
      newValue: sheet.getValue(row, col),
    });
    sheet._emit(Events.EditorStatusChanged, {
      sheet,
      sheetName: sheet.name(),
      oldStatus: 2,
      newStatus: 0,
    });
    this.view.a11yAnnounce(sheet); // TASK 130: after commit the official re-announces "cell X has value …, "
    this.view.schedule();
    return true;
  },
} satisfies ThisType<InteractionState>;
export interface InteractionEndEditApi {
  endEdit(ignoreValueChange?: boolean): boolean;
}
