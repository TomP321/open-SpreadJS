import type { DesignerApi as Designer } from '../designer-api.ts';
import { TemplateNames } from '../names-generated.ts';
import { activeSheet, topCell } from '../commands/actions.ts';
import {
  allCategory,
  formulaFromArguments,
  functionParameters,
} from '../function-library.ts';

/** Formulas ▸ Insert Function: search, category gallery and function gallery. */
export function showInsertFunction(d: Designer): void {
  d.showDialog(
    TemplateNames.InsertFunctionDialogTemplate ??
      'insertFunctionDialogTemplate',
    { category: allCategory, search: '', function: 'ABS' },
    (data) => d.openFunctionArguments(String(data.function ?? 'ABS')),
  );
}
/**
 * Opens the Function Arguments dialog (the trial's `moreFunctionDialogTemplate`)
 * for one function. It is reached from Insert Function and straight from a
 * Formulas tab gallery, and OK writes the formula into the active cell.
 */
export function openFunctionArguments(d: Designer, name: string): void {
  const parameters = functionParameters(name);
  d.showDialog(
    TemplateNames.MoreFunctionDialogTemplate ?? 'moreFunctionDialogTemplate',
    { function: name, args: parameters.map(() => '') },
    (data) => {
      const formula = formulaFromArguments(
        name,
        Array.isArray(data.args) ? data.args.map(String) : [],
      );
      d.insertFormula(formula);
    },
  );
}
/** Writes a finished formula into the active cell through the undoable editor. */
export function insertFormula(d: Designer, formula: string): void {
  const sheet = activeSheet(d);
  const { row, col } = topCell(sheet);
  const text = formula.startsWith('=') ? formula : `=${formula}`;
  d._rangePick = null;
  d.runUndoable('editCell', { row, col, value: text });
  d.invalidate();
}
