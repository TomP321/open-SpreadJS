/*
 * Dialog bodies for the Formulas tab's function dialogs.
 *
 * Follows the running v19 trial: the Insert Function dialog offers
 * `Search for a function:`, `Function Category:` and `Function List:` galleries
 * plus the signature and description of the selected function; choosing one
 * opens `Function Arguments`, which edits one row per parameter, previews
 * `Formula = NAME(...)` and writes the formula into the active cell on OK.
 */
export type { FunctionDialogData } from './function-dialog-data.ts';
export { InsertFunctionBody } from './InsertFunctionBody.tsx';
export { FunctionArgumentsBody } from './FunctionArgumentsBody.tsx';
