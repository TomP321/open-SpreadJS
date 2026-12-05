import { sheetAt, num } from './command-context.ts';
import type { SweepCommand } from './command-sweep-type.ts';

export const autoSumCommands: Record<string, SweepCommand> = {
  /* TASK 157 item 4 (`.probe/t157/k100-altsum.mjs`, `k101-autosum-undo.mjs`, 19.2.5 trial, real
   * Alt+= keyboard): the AutoSum chord records the CORE command `insertSumFunction` the moment it
   * types the summed range into the cell editor (the stack is `["insertSumFunction"]` while the
   * editor is still open), the Enter commit adds the usual `editCell` on top, and:
   *  * undo #1 pops `editCell` (the cell is empty again, the editor closed);
   *  * undo #2 pops `insertSumFunction` (the cell was already empty — the replay changes nothing);
   *  * redo of `insertSumFunction` RE-OPENS the cell editor with the typed formula
   *    (`isEditing()` true, the cell still empty). */
  insertSumFunction: {
    canUndo: true,
    execute(context, options, isUndo) {
      const sheet = sheetAt(context, options);
      const row = num(options.row),
        col = num(options.col);
      if (!sheet || row === undefined || col === undefined) return undefined;
      // The optional interaction hook is a runtime/private renderer capability, not part of the exposed view type.
      const interaction = (
        sheet._view() as
          | {
              interaction?: {
                runSumFunctionChord?: (redo: boolean) => boolean;
                insertSumFormula?: (
                  row: number,
                  col: number,
                  formula: string,
                ) => boolean;
                insertAutoSumChord?: (
                  fnName?: string,
                  allowLeftRun?: boolean,
                ) => void;
                isEditing?: boolean;
              };
            }
          | undefined
      )?.interaction;
      if (isUndo === true)
        return interaction?.runSumFunctionChord?.(false) === true
          ? true
          : undefined;
      const formula =
        typeof options.formula === 'string' ? options.formula : undefined;
      options.previousValue = sheet.getValue(row, col) ?? null;
      options.previousFormula = sheet.getFormula(row, col) ?? null;
      if (options._typedOnly === true) return true; // the replay: redo re-types the formula
      // Supervisor completion (2026-12-02): without an explicit formula (the Alt+= chord and the two
      // AutoSum command names) the command types the summed range into the editor like the trial.
      if (formula)
        return interaction?.insertSumFormula?.(row, col, formula) === true;
      interaction?.insertAutoSumChord?.('SUM');
      return interaction?.isEditing === true;
    },
  },
};
