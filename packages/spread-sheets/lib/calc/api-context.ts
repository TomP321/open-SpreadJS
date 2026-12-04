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
