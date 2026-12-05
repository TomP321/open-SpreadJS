/**
 * `GC.Spread.Sheets.Commands.startTransaction / endTransaction / undoTransaction`
 * (TASK 44, trial-observed semantics).
 *
 * Trial behaviour captured black-box on the 19.2.5 trial page:
 * - `startTransaction(wb, options)` remembers the data-model state of every
 *   worksheet named in `options.sheetName` (a string or an array of names).
 *   Without `sheetName` nothing is recorded (trial: `undoTransaction` then
 *   leaves the model untouched).
 * - `endTransaction(wb, options)` stores the recorded changes onto the same
 *   options object under a `changes<sheetName>` key (trial observed:
 *   `{ cmd, sheetName, changesSheet1 }`; a renamed sheet produced
 *   `changesZeta`). The trial also attaches private bookkeeping properties to
 *   the options object; those are internal and not reproduced here.
 * - `undoTransaction(wb, options)` reverts every change recorded for that
 *   options object (trial: value writes and a cell backColor set inside the
 *   transaction are undone).
 * - Nested transactions: changes are recorded into the OUTERMOST open
 *   transaction only; undoing an inner transaction does nothing (trial: the
 *   inner undo left the value, the outer undo reverted both cells).
 * - `undoTransaction` for an options object that never started a transaction
 *   is a no-op and does not throw.
 *
 * The snapshot/diff helpers are shared with the built-in command constants
 * (`command-constants.ts`) which record their own undo state.
 */
export { captureRect } from './transactions/capture.ts';
export type { CellChange } from './transactions/diff.ts';
export { diffSnapshots } from './transactions/diff.ts';
export { restoreCell } from './transactions/restore.ts';
export {
  startTransaction,
  endTransaction,
  undoTransaction,
} from './transactions/stack.ts';
