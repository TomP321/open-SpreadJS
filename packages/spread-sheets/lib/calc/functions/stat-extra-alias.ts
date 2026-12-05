import { type DefinedFunction } from './common.ts';
import { getBuiltin } from '../evaluate.ts';
import { error, ErrorCode } from '../values.ts';

export function alias(
  name: string,
  target: string,
  min: number,
  max: number,
): DefinedFunction {
  return {
    name,
    min,
    max,
    evaluate: (args, ctx) => {
      const source = getBuiltin(target);
      if (!source) return error(ErrorCode.name);
      return source.evaluate(args, ctx);
    },
  };
}
