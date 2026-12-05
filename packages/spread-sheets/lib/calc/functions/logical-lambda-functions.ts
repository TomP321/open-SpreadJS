import { Args, EvalContext } from '../evaluate.ts';
import { Value, ErrorThrown, error, ErrorCode } from '../values.ts';
import { define, type DefinedFunction } from './common.ts';

function evaluateWithEnvironment(
  args: Args,
  node: ReturnType<Args['node']>,
  ctx: EvalContext,
  environment: { vars: Map<string, Value>; parent?: EvalContext['env'] },
): Value {
  const evaluator = args.evaluatorRef();
  try {
    return evaluator.evaluate(node, { ...ctx, env: environment });
  } catch (thrown) {
    if (thrown instanceof ErrorThrown) return thrown.value;
    throw thrown;
  }
}

export const LOGICAL_LAMBDA_FUNCTIONS: DefinedFunction[] = [
  define(
    'LET',
    3,
    253,
    (args, ctx) => {
      const environment = { vars: new Map(ctx.env?.vars), parent: ctx.env };
      let index = 0;
      while (index + 2 < args.count) {
        const nameNode = args.node(index);
        if (nameNode.kind !== 'name') return error(ErrorCode.value);
        const valueNode = args.node(index + 1);
        const value = evaluateWithEnvironment(
          args,
          valueNode,
          ctx,
          environment,
        );
        environment.vars.set(nameNode.name.toUpperCase(), value);
        index += 2;
      }
      const resultNode = args.node(index);
      return evaluateWithEnvironment(args, resultNode, ctx, environment);
    },
    { lazy: true },
  ),
  define(
    'LAMBDA',
    1,
    253,
    (args, ctx) => {
      const params: string[] = [];
      for (let index = 0; index < args.count - 1; index++) {
        const node = args.node(index);
        if (node.kind !== 'name') return error(ErrorCode.value);
        params.push(node.name);
      }
      const bodyNode = args.node(args.count - 1);
      return { kind: 'lambda', params, body: bodyNode, context: ctx.env };
    },
    { lazy: true },
  ),
];
