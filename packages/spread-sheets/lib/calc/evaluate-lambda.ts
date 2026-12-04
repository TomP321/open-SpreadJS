import { type EvaluatorState } from './evaluate-state.ts';
import { LambdaValue, Value, EvalEnvironment, MISSING } from './values.ts';
import { type EvalContext } from './evaluate-types.ts';
import { AstNode } from './parser.ts';

export function invokeLambdaValues(this: EvaluatorState, lambda: LambdaValue, values: Value[], ctx: EvalContext): Value {
    const vars = new Map<string, Value>();
    for (let index = 0; index < lambda.params.length; index++)
      vars.set(lambda.params[index]!.toUpperCase(), values[index] ?? null);
    const env: EvalEnvironment = { vars, parent: lambda.context };
    // Lambda closures store the parsed body behind the shared unknown payload type.
    return this.evaluate(lambda.body as AstNode, { ...ctx, env });
  }

export function invokeLambda(this: EvaluatorState, lambda: LambdaValue, argNodes: AstNode[], ctx: EvalContext): Value {
    const vars = new Map<string, Value>();
    for (let i = 0; i < lambda.params.length; i++) {
      const node = argNodes[i];
      vars.set(
        lambda.params[i]!.toUpperCase(),
        !node || node.kind === 'missing' ? MISSING : this.evaluate(node, ctx),
      );
    }
    const env: EvalEnvironment = { vars, parent: lambda.context };
    // Lambda closures store the parsed body behind the shared unknown payload type.
    return this.evaluate(lambda.body as AstNode, { ...ctx, env });
  }
