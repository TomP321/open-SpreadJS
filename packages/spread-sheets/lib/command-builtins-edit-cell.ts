import { Style } from './primitives.ts';
import { parseEditText } from './sheet-cells.ts';
import { coordinate } from './sheet-common.ts';
import type { Workbook } from './workbook.ts';
import { Events } from './events.ts';
import { object } from './serialization.ts';
import type { SweepCommand } from './command-sweep-type.ts';
import { writeAutoFormatter, restoreEditStyle } from './command-edit-style.ts';
import { restoreEditState, captureEditState } from './command-edit-state.ts';
import { validateEdit } from './command-edit-validation.ts';

export const editCellCommands: Record<string, SweepCommand> = {
  editCell: {
    canUndo: true,
    execute(context, options, isUndo) {
      // Built-ins receive the owning workbook via the public unknown command context.
      const workbook = context as Workbook;
      const sheet =
        typeof options.sheetName === 'string'
          ? workbook.getSheetFromName(options.sheetName)
          : workbook.getActiveSheet();
      if (!sheet) return false;
      const row = Number(options.row),
        col = Number(options.col);
      coordinate(row);
      coordinate(col);
      const previousValue = sheet.getValue(row, col);
      // TASK 139 (battery `ui.type_enter` official `um:undo` `dStepSel: 0.0 -> 5`): the entry remembers
      // the selection state as it was when the commit ran; a replay (undo OR redo) restores it, and —
      // as the pre-existing rendering test measured on the trial — brings the edited sheet back to the
      // front. The trial's `editCell` never moves the selection itself (battery `g1.editCell_value`:
      // execute, undo and redo are all selection-free), so this recorded state replaces the older
      // "select the edited cell" replay step.
      const replayed = Object.hasOwn(options, '_before');
      captureEditState(sheet, options, row, col, isUndo, replayed);
      if (!validateEdit(sheet, options, row, col, isUndo)) return false;
      // TASK 139 (battery `g1.editCell_sameValue`, official dStack=1/cmds=['editCell']): a
      // command-level re-commit of the SAME content DOES record an undo step on the trial — the
      // "unchanged commit records nothing" behaviour (TASK 112) lives in the UI editor, which
      // skips dispatching `editCell` when the committed text is unchanged (interaction.endEdit).
      const before = object(options._before);
      /* TASK 155 item 1 (probe `.probe/t155/b-trial.json` + `c-trial.json`, measured on the trial):
       * a `newValue` that is TEXT is read back through the cell's formatter exactly like the editor
       * path does — `1,234`→1234, `50%`→0.5, `1/2/2024`→Date, `0012`→12, `$5`→5, `10:30`→time,
       * `TRUE`→true, `3/4`→Date(current year) — and the trial caches the recognised pattern as the
       * cell's `autoFormatter` marker (`50%` stores `{"value":0.5,"style":{"autoFormatter":{"formatCached":"0%"}}}`).
       * `autoFormat: false` is the documented switch OFF: the raw text is stored and no marker is
       * written (`{"value":"50%"}`, no style). A non-string value (number, Date) is stored verbatim
       * with no marker (battery `g1.editCell_number`). */
      const editAsText =
        typeof options.newValue === 'string' &&
        options.newValue.length > 0 &&
        options.autoFormat !== false;
      const textForFormat = editAsText ? options.newValue : undefined;
      /* TASK 138 (battery `e-type-formula-commit`, Windows): a FORMULA commit announces the cell's
       * evaluation (`RangeChanged` action=6) BEFORE the write's `CellChanged` (measured live:
       * `EditEnd → RangeChanged → CellChanged`). Keeping the calc service RUNNING around the
       * formula write lets its queue flush inside `setFormula`, whose end-of-flush `RangeChanged`
       * then precedes the write's own notification. Value commits keep the suspension below
       * (battery `e-type-commit-tab`/`e-type-commit-enter`: `CellChanged → ValueChanged → the
       * dependent recalculation's `RangeChanged` — suspending the queue around the write is what
       * holds the dependent notification back until after the `ValueChanged` emit). */
      const formulaCommit =
        !isUndo &&
        typeof options.newValue === 'string' &&
        options.newValue.startsWith('=');
      if (!formulaCommit) sheet.suspendCalcService();
      try {
        if (isUndo) {
          restoreEditState(workbook, sheet, options);
          // TASK 138 (`e-undo`): the transaction rolls back in REVERSE order — the automatic-format
          // style first (its own `CellChanged`), then the value (`CellChanged` + `ValueChanged`).
          // TASK 139 (battery `g1.editCell_value` official `u1.dJson` `style (missing)`): the slot
          // the execute materialised is dropped again, so the cell serializes as it did before.
          // The open edit snapshot stores the original style record captured before execution.
          if (options._autoFormatted)
            restoreEditStyle(
              sheet,
              row,
              col,
              before.style as Style | string | undefined,
            );
          if (typeof before.formula === 'string') {
            sheet.setFormula(row, col, before.formula);
            sheet._setCalculatedValue(row, col, before.value);
          } else {
            sheet.setFormula(row, col, null);
            sheet.setValue(row, col, before.value);
          }
        } else if (formulaCommit)
          sheet.setFormula(row, col, options.newValue as string); // formulaCommit records the earlier string guard.
        else {
          if (sheet.getFormula(row, col) !== null)
            sheet.setFormula(row, col, null);
          sheet.setValue(
            row,
            col,
            editAsText
              ? parseEditText(sheet, row, col, options.newValue as string)
              : options.newValue,
          ); // editAsText records the earlier string guard.
          sheet._autoExpandTables(row, col, previousValue);
        }
        if (!isUndo && replayed) restoreEditState(workbook, sheet, options); // TASK 139 (`g1.editCell_value` official `r1`): the redo replay re-applies the recorded selection
        options._applied = true;
        const newValue = sheet.getValue(row, col);
        // A formula commit announces the result as the evaluation's `RangeChanged` only — the
        // trial fires no `ValueChanged` for it (the user set a formula, not a value).
        if (!formulaCommit && !Object.is(previousValue, newValue))
          sheet._emit(Events.ValueChanged, {
            sheet,
            sheetName: sheet.name(),
            row,
            col,
            oldValue: previousValue,
            newValue,
          });
        sheet.resumeCalcService();
        if (!isUndo && !formulaCommit && options.autoFormat !== false) {
          // TASK 138 (`e-type-*-commit`): the trial's second write — the cell's automatic number
          // format taken from the committed text — announced as a further `CellChanged`.
          // TASK 139 (`g1.editCell_number` vs `g1.editCell_value`/`ui.type_enter`): the trial writes
          // that marker only for a TEXT commit, so a command-level number leaves the cell style-free.
          // TASK 155 item 1 (`c-trial` probe): `autoFormat:false` writes no marker either.
          options._autoFormatted = writeAutoFormatter(
            sheet,
            row,
            col,
            typeof options.editText === 'string'
              ? options.editText
              : textForFormat,
            newValue,
          );
        }
        if (
          !isUndo &&
          sheet.getDataValidator(row, col) &&
          !sheet.isValid(row, col, newValue)
        )
          sheet._emit(Events.ValidationError, {
            sheet,
            sheetName: sheet.name(),
            row,
            col,
            validator: sheet.getDataValidator(row, col),
            value: newValue,
          });
      } finally {
        sheet.resumeCalcService();
      }
      return true;
    },
  },
};
