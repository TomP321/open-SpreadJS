import type { CommandOptions } from './commands.ts';
import type { Worksheet } from './worksheet.ts';
import { Events } from './events.ts';

export function validateEdit(
  sheet: Worksheet,
  options: CommandOptions,
  row: number,
  col: number,
  isUndo: boolean | undefined,
): boolean {
  // TASK 108 (official probe): a Stop/Warning alert blocks the COMMAND write — the sheet
  // layer (Designer) raises the dialog and retries or cancels. TASK 160 (both-sides probe):
  // the UI editor path (interaction.endEdit) previews the parsed value silently around this
  // rejection (model + recalc, no announcements, no undo entry) exactly like the trial does
  // while its alert is open. Information alerts (errorStyle 2) commit the value; formulas
  // validate on their result, skipped here.
  // The validator getter returns unknown; legacy validation probes these optional methods.
  const validator = sheet.getDataValidator(row, col) as {
    showErrorMessage?: () => boolean;
    errorStyle?: () => number;
  } | null;
  if (
    !isUndo &&
    validator &&
    validator.showErrorMessage?.() &&
    (validator.errorStyle?.() ?? 0) !== 2 &&
    !(
      typeof options.newValue === 'string' && options.newValue.startsWith('=')
    ) &&
    !sheet.isValid(row, col, options.newValue)
  ) {
    options._validationRejected = true;
    sheet._emit('EditValidationFailed', {
      sheet,
      sheetName: sheet.name(),
      row,
      col,
      validator,
      value: options.newValue,
    });
    // The contract-level event (IValidationErrorEventArgs in the public d.ts) fires on the
    // failed validation too — the rejected-commit probe (TASK 108) says nothing about it,
    // and the pre-existing `M4 events` test requires it on an invalid editCell.
    sheet._emit(Events.ValidationError, {
      sheet,
      sheetName: sheet.name(),
      row,
      col,
      validator,
      value: options.newValue,
    });
    return false;
  }
  return true;
}
