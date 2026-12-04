import { type EvaluatorState } from './evaluate-state.ts';
import { FunctionNode } from './parser.ts';
import { type EvalContext } from './evaluate-types.ts';
import { Value, ReferenceValue, error, ErrorCode, ErrorThrown } from './values.ts';
import { sumReferenceValues } from './evaluate-sum.ts';
import { Args } from './evaluate-args.ts';
import type { Evaluator } from './evaluate-class.ts';
import { getBuiltin } from './evaluate-registry.ts';

export function callFunction(this: EvaluatorState, node: FunctionNode, ctx: EvalContext): Value {
    const name = node.name.startsWith('_XLFN.') ? node.name.slice(6) : node.name;
    if (name === 'SUM' && node.args.length === 1) {
      const argument = node.args[0]!;
      const ref = argument.kind === 'ref' ? this.resolveRef(argument, ctx) : undefined;
      if (ref instanceof ReferenceValue) return sumReferenceValues(ctx, ref);
    }
    // Only this evaluation path populates the AST argument cache with Args.
    const cachedArgs = node._args as Args | undefined;
    // These functions are installed only on Evaluator.prototype; the state view
    // exposes its private members without changing the concrete instance passed to Args.
    const args = cachedArgs ? cachedArgs.reset(ctx, this as unknown as Evaluator) : new Args(node.args, ctx, this as unknown as Evaluator);
    if (!cachedArgs) node._args = args;
    const bound = this.host.boundFunction?.(name, ctx.sheet, ctx.row, ctx.col);
    const custom = bound ?? this.host.getCustomFunction(name, ctx.sheet);
    if (custom) return this.callCustomFunction(custom, node, ctx);
    const builtin = getBuiltin(name);
    if (!builtin) {
      const sparkline = this.host.getSparklineFunction?.(name);
      if (sparkline) return this.callCustomFunction(sparkline, node, ctx);
      return error(ErrorCode.name);
    }
    try {
      return builtin.evaluate(args, ctx);
    } catch (thrown) {
      if (thrown instanceof ErrorThrown) return thrown.value;
      throw thrown;
    }
  }
