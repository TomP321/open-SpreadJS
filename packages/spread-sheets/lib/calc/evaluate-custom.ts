import { type EvaluatorState } from './evaluate-state.ts';
import { type CustomFunctionLike, type EvalContext } from './evaluate-types.ts';
import { FunctionNode } from './parser.ts';
import { Value, MISSING, ErrorThrown, error, ErrorCode, isMissing, isReference, isArray } from './values.ts';
import { Args } from './evaluate-args.ts';
import type { Evaluator } from './evaluate-class.ts';
import { scalar } from './evaluate-coercion.ts';
import { toMatrix } from './evaluate-matrix.ts';
import { implicitIntersect } from './evaluate-intersection.ts';

export function callCustomFunction(this: EvaluatorState, fn: CustomFunctionLike, node: FunctionNode, ctx: EvalContext): Value {
    // These functions are installed only on Evaluator.prototype; the state view
    // exposes its private members without changing the concrete instance passed to Args.
    const args = new Args(node.args, ctx, this as unknown as Evaluator);
    try {
      const lazy = fn.isBranch?.() === true;
      if (lazy) {
        const testIndex = fn.findTestArgument?.() ?? 0;
        const testValue = args.value(testIndex);
        const branch = fn.findBranchArgument?.(scalar(ctx, testValue)) ?? -1;
        const values: unknown[] = [];
        for (let i = 0; i < node.args.length; i++) {
          if (i === testIndex || i === branch) values.push(this.customArgument(fn, args, i, ctx));
          else if (args.node(i).kind === 'missing') values.push(MISSING);
          else values.push(undefined);
        }
        const evaluate = fn.evaluate.bind(fn) as (...items: unknown[]) => unknown;
        const result = this.runCustom(fn, evaluate, ctx, values);
        return this.fromCustomResult(result);
      }
      const values: unknown[] = [];
      for (let i = 0; i < node.args.length; i++) values.push(this.customArgument(fn, args, i, ctx));
      const evaluate = fn.evaluate.bind(fn) as (...items: unknown[]) => unknown;
      const result = this.runCustom(fn, evaluate, ctx, values);
      return this.fromCustomResult(result);
    } catch (thrown) {
      if (thrown instanceof ErrorThrown) return thrown.value;
      throw thrown;
    }
  }

// TASK 140 (battery key customFn): an exception thrown by a custom function's USER code
  // becomes a #VALUE! cell error on the trial (`=BOOM(1)` -> {_calcError:'#VALUE!',_code:15});
  // it must never propagate out of the calculation flush (it poisoned every later write on
  // the battery sheet — keys p.deletecontrol, p.arraydelete2, p.r1c1wb).
export function runCustom(this: EvaluatorState, fn: CustomFunctionLike, evaluate: (...items: unknown[]) => unknown, ctx: EvalContext, values: unknown[]): unknown {
    try {
      return fn.isContextSensitive?.() ? evaluate(this.contextObject(ctx), ...values) : evaluate(...values);
    } catch (thrown) {
      if (thrown instanceof ErrorThrown) throw thrown;
      return error(ErrorCode.value);
    }
  }

export function customArgument(this: EvaluatorState, fn: CustomFunctionLike, args: Args, index: number, ctx: EvalContext): unknown {
    const node = args.node(index);
    if (node.kind === 'missing') return MISSING;
    const value = args.value(index);
    if (isMissing(value)) return MISSING;
    if (fn.acceptsReference?.(index) && isReference(value)) return value;
    if (fn.acceptsArray?.(index) && (isReference(value) || isArray(value))) return toMatrix(ctx, value);
    if (fn.acceptsError?.(index)) return isReference(value) ? implicitIntersect(ctx, value) : value;
    return scalar(ctx, value);
  }
