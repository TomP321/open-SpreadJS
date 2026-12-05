import { type EvaluatorState } from './evaluate-state.ts';
import { AstNode } from './parser.ts';
import { type EvalContext } from './evaluate-types.ts';
import { ScalarValue, CalcArray } from './values.ts';
import { scalar as coerceScalar, toNumber } from './evaluate-coercion.ts';
import { toMatrix } from './evaluate-matrix.ts';

/** Evaluates a node and coerces references with implicit intersection. */
export function scalar(
  this: EvaluatorState,
  node: AstNode,
  ctx: EvalContext,
): ScalarValue {
  return coerceScalar(ctx, this.evaluate(node, ctx));
}

export function number(
  this: EvaluatorState,
  node: AstNode,
  ctx: EvalContext,
): number {
  return toNumber(ctx, this.evaluate(node, ctx));
}

/** Evaluates a node forcing array semantics (SUMPRODUCT and friends). */
export function arrayArg(
  this: EvaluatorState,
  node: AstNode,
  ctx: EvalContext,
): CalcArray {
  const value = this.evaluate(node, { ...ctx, arrayMode: true });
  return new CalcArray(toMatrix(ctx, value));
}
