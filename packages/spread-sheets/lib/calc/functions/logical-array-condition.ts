import { EvalContext, toMatrix, Args } from '../evaluate.ts';
import {
  Value,
  CalcArray,
  ReferenceValue,
  isReference,
  isArray,
  ScalarValue,
  isError,
} from '../values.ts';
import { scalarOf, truthy } from './logical-scalar.ts';

export function arrayCondition(
  ctx: EvalContext,
  value: Value,
): CalcArray | undefined {
  if (value instanceof ReferenceValue) {
    if (value.areas.length !== 1) return undefined;
    const area = value.areas[0]!;
    if (area.r1 === area.r2 && area.c1 === area.c2) return undefined;
    /* TASK 124 (measured): without dynamic arrays the trial does NOT broadcast a
     * multi-cell condition — `IF(A1:B1,"a","b")` answers `#VALUE!`. */
    if (!ctx.arrayMode && !ctx.host.allowDynamicArray()) return undefined;
    return new CalcArray(toMatrix(ctx, value));
  }
  if (value instanceof CalcArray) return value;
  return undefined;
}

/** Evaluates an array formula branch for each element of the condition. */
export function selectArray(
  args: Args,
  ctx: EvalContext,
  condition: CalcArray,
  trueNode: () => Value,
  falseNode: () => Value,
): Value {
  const trueValue = trueNode();
  const falseValue = falseNode();
  const trueMatrix =
    isReference(trueValue) || isArray(trueValue)
      ? toMatrix(ctx, trueValue)
      : [[scalarOf(ctx, trueValue)]];
  const falseMatrix =
    isReference(falseValue) || isArray(falseValue)
      ? toMatrix(ctx, falseValue)
      : [[scalarOf(ctx, falseValue)]];
  const rows = condition.rowCount;
  const cols = condition.colCount;
  const result: ScalarValue[][] = [];
  for (let r = 0; r < rows; r++) {
    const row: ScalarValue[] = [];
    for (let c = 0; c < cols; c++) {
      const test = truthy(condition.at(r, c));
      if (isError(test)) row.push(test);
      else {
        const matrix = test ? trueMatrix : falseMatrix;
        row.push(matrix[r]?.[c] ?? matrix[0]?.[0] ?? null);
      }
    }
    result.push(row);
  }
  void args;
  return new CalcArray(result);
}
