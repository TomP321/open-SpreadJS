import { Args, EvalContext } from '../evaluate.ts';
import {
  Value,
  isError,
  ReferenceValue,
  CalcArray,
  error,
  ErrorCode,
} from '../values.ts';
import { NestedArgs, IgnoreErrorArgs } from './math-aggregate-args.ts';
import {
  averageValues,
  countValues,
  aggregateValues,
} from './math-aggregate-numbers.ts';
import {
  varianceValues,
  medianValues,
  percentileValues,
} from './math-aggregate-statistics.ts';
import { integer } from './common.ts';

export function aggregate(args: Args, ctx: EvalContext): Value {
  const code = Math.trunc(args.number(0));
  const options = Math.trunc(args.number(1));
  // TASK 124 (measured): AGGREGATE's first ref operand must be a reference or array
  // (AGGREGATE(1,2,3) -> #VALUE!); an error there propagates (AGGREGATE(D1,1,2) -> #DIV/0!).
  {
    const ref1 = args.value(2);
    if (isError(ref1)) return ref1;
    if (!(ref1 instanceof ReferenceValue) && !(ref1 instanceof CalcArray))
      return error(ErrorCode.value);
  }
  const values: Value[] = [];
  for (let index = 2; index < args.count; index++)
    values.push(args.value(index));
  const nested = new NestedArgs(values);
  const ignoreErrors = Boolean(options & 2);
  const aggregateArg = new IgnoreErrorArgs(values, ignoreErrors);
  void nested;
  switch (code) {
    case 1:
      return averageValues(aggregateArg, ctx);
    case 2:
      return countValues(aggregateArg, ctx, false);
    case 3:
      return countValues(aggregateArg, ctx, true);
    case 4:
      return aggregateValues(aggregateArg, ctx, 'max');
    case 5:
      return aggregateValues(aggregateArg, ctx, 'min');
    case 6:
      return aggregateValues(aggregateArg, ctx, 'product');
    case 7:
      return varianceValues(aggregateArg, ctx, true, true);
    case 8:
      return varianceValues(aggregateArg, ctx, true, false);
    case 9:
      return aggregateValues(aggregateArg, ctx, 'sum');
    case 10:
      return varianceValues(aggregateArg, ctx, false, true);
    case 11:
      return varianceValues(aggregateArg, ctx, false, false);
    case 12:
      return medianValues(aggregateArg, ctx);
    case 13:
      return aggregateValues(aggregateArg, ctx, 'mode');
    case 14:
      return aggregateValues(
        aggregateArg,
        ctx,
        'large',
        integer(args.number(3)),
      );
    case 15:
      return aggregateValues(
        aggregateArg,
        ctx,
        'small',
        integer(args.number(3)),
      );
    case 16:
      return percentileValues(aggregateArg, ctx, args.number(3));
    case 17:
      return percentileValues(aggregateArg, ctx, args.number(3), true);
    case 18:
      return percentileValues(aggregateArg, ctx, args.number(3));
    case 19:
      return percentileValues(aggregateArg, ctx, args.number(3), true);
    default:
      return error(ErrorCode.value);
  }
}
