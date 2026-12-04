import { type Worksheet } from '../worksheet.ts';

/**
 * Adjust a numeric input cell by repeated writes until a dependent formula reaches the target.
 * @param changingRow Zero-based input row; changingColumn is also zero-based.
 * @param formulaRow Zero-based result row; formulaColumn is also zero-based.
 * @returns True on convergence or when a synchronous callback returns true.
 * @remarks Defaults to 200 iterations and tolerance 0.001. Writes remain on failure;
 * no rollback or undo transaction is provided. Promise callbacks are not awaited.
 */
export function goalSeek(
  changingSheet: Worksheet,
  changingRow: number,
  changingColumn: number,
  formulaSheet: Worksheet,
  formulaRow: number,
  formulaColumn: number,
  desiredResult: number,
  options: { maximumIterations?: number; tolerance?: number; callback?: (info: unknown) => boolean | void | Promise<boolean | void> } = {},
): boolean | Promise<boolean> {
  const maximumIterations = options.maximumIterations ?? 200;
  const tolerance = options.tolerance ?? 0.001;
  const readValue = (): number => Number(formulaSheet.getValue(formulaRow, formulaColumn));
  const write = (x: number): void => { changingSheet.setValue(changingRow, changingColumn, x); };
  let x0 = Number(changingSheet.getValue(changingRow, changingColumn)) || 0;
  write(x0);
  let f0 = readValue();
  if (!Number.isFinite(f0)) return false;
  if (Math.abs(f0 - desiredResult) <= tolerance) { options.callback?.({ currentIteration: 0, currentValue: x0, currentFormulaResult: f0, succeeded: true }); return true; }
  // Second probe point: a relative step (or ±1 at zero); for a linear formula the secant
  // step lands on the exact solution in one iteration.
  let x1 = x0 + (Math.abs(x0) > 1e-9 ? Math.abs(x0) * 0.05 + tolerance : 1);
  write(x1);
  let f1 = readValue();
  if (!Number.isFinite(f1)) return false;
  for (let iteration = 1; iteration <= maximumIterations; iteration++) {
    let next: number;
    if (Math.abs(f1 - f0) > 1e-12) {
      next = x1 - (f1 - desiredResult) * (x1 - x0) / (f1 - f0);
    } else {
      next = x1 + (desiredResult > f1 ? Math.abs(desiredResult - f1) * 0.1 + 1 : -(Math.abs(f1 - desiredResult) * 0.1 + 1));
    }
    if (!Number.isFinite(next)) return false;
    write(next);
    const result = readValue();
    if (!Number.isFinite(result)) return false;
    const done = Math.abs(result - desiredResult) <= tolerance;
    const info = { currentIteration: iteration, currentValue: next, currentFormulaResult: result, succeeded: done };
    const callbackResult = options.callback?.(info);
    if (callbackResult === true || done) return true;
    x0 = x1; f0 = f1;
    x1 = next; f1 = result;
  }
  return Math.abs(f1 - desiredResult) <= tolerance;
}
