import { type CalcEngine } from './engine.ts';
import { type Workbook } from '../workbook.ts';
import { error, ErrorCode } from './values.ts';

export function engineOf(context: unknown): CalcEngine | undefined {
  if (!context || typeof context !== 'object') return undefined;
  // The context accepts structural workbook/sheet objects, not just class instances.
  const record = context as { getParent?: () => Workbook };
  const parent = record.getParent?.();
  if (parent && typeof parent._calcEngine === 'function') return parent._calcEngine();
  // No nominal check: direct workbook-like contexts use the same duck-typed method.
  const workbook = context as Workbook;
  if (typeof workbook._calcEngine === 'function') return workbook._calcEngine();
  return undefined;
}

/**
 * Evaluate formula text without writing it to a cell.
 * @param context Workbook or attached worksheet; a missing engine yields a CalcError.
 * @param baseRow Zero-based evaluation row, used for relative references and contextual functions.
 * @param baseColumn Zero-based evaluation column.
 * @param useR1C1 Parse R1C1 rather than A1 references; uses the active calculation language.
 * @param preserveArrayResult Return a two-dimensional value array instead of a scalar.
 * @returns Computed value or CalcError, not a promise.
 */
export function evaluateFormula(
  context: object,
  formula: string,
  baseRow?: number,
  baseColumn?: number,
  useR1C1?: boolean,
  preserveArrayResult?: boolean,
): unknown {
  const engine = engineOf(context);
  if (!engine) return error(ErrorCode.value);
  return engine.evaluateFormulaValue(context, formula, baseRow ?? 0, baseColumn ?? 0, useR1C1, preserveArrayResult);
}

/**
 * Promise-based wrapper around immediate formula evaluation in A1 notation.
 * @param baseRow Zero-based evaluation row.
 * @param baseColumn Zero-based evaluation column.
 * @remarks Does not schedule background calculation or await asynchronous custom functions.
 */
export function evaluateFormulaAsync(
  context: object,
  formula: string,
  baseRow?: number,
  baseColumn?: number,
): Promise<unknown> {
  const engine = engineOf(context);
  if (!engine) return Promise.resolve(error(ErrorCode.value));
  return engine.evaluateFormulaAsyncValue(context, formula, baseRow ?? 0, baseColumn ?? 0);
}
