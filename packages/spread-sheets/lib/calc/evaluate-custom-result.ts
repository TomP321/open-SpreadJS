import { type EvaluatorState } from './evaluate-state.ts';
import {
  Value,
  SparklineExValue,
  CalcError,
  CalcArray,
  ReferenceValue,
  normalizeNumber,
} from './values.ts';
import { type EvalContext } from './evaluate-types.ts';

export function fromCustomResult(this: EvaluatorState, result: unknown): Value {
  if (result === undefined || result === null) return null;
  if (result instanceof SparklineExValue) return result;
  if (result instanceof CalcError) return result;
  if (result instanceof CalcArray || result instanceof ReferenceValue)
    return result;
  if (Array.isArray(result)) {
    return new CalcArray(
      // Custom functions may return arbitrary array entries; preserve them
      // verbatim in CalcArray instead of coercing or validating each element.
      result.map((row: unknown) =>
        Array.isArray(row) ? (row as Value[]) : [row as Value],
      ),
    );
  }
  if (typeof result === 'number') return normalizeNumber(result);
  if (
    typeof result === 'string' ||
    typeof result === 'boolean' ||
    result instanceof Date
  )
    return result;
  if (typeof result === 'object' && result && 'error' in result)
    return new CalcError(String(result.error));
  return String(result);
}

export function contextObject(
  this: EvaluatorState,
  ctx: EvalContext,
): Record<string, unknown> {
  return {
    sheet: ctx.sheet,
    sheetName: ctx.sheet.name(),
    row: ctx.row,
    column: ctx.col,
  };
}
