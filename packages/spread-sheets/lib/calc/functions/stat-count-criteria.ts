import { Args, EvalContext } from '../evaluate.ts';
import {
  Value,
  error,
  ErrorCode,
  ReferenceValue,
  ScalarValue,
} from '../values.ts';
import { entries, makeCriterion } from './common.ts';

export function countIfs(args: Args, ctx: EvalContext): Value {
  /* TASK 124 (measured): COUNTIFS requires references for its ranges (`=COUNTIFS(1,2,3)` -> #VALUE!)
   * and an odd argument count (`=COUNTIFS(A1:A3,1,2)` -> #VALUE!). */
  if (args.count % 2 !== 0) return error(ErrorCode.value);
  const pairs = Math.floor(args.count / 2);
  for (let index = 0; index < pairs; index++)
    if (!(args.value(index * 2) instanceof ReferenceValue))
      return error(ErrorCode.value);
  const ranges: ScalarValue[][] = [];
  const criteria = [];
  for (let index = 0; index < pairs; index++) {
    ranges.push([...entries(args, ctx, index * 2)].map((entry) => entry.value));
    criteria.push(makeCriterion(args.scalar(index * 2 + 1)));
  }
  const size = ranges[0]?.length ?? 0;
  let count = 0;
  for (let index = 0; index < size; index++) {
    let matchesAllCriteria = true;
    for (let pair = 0; pair < pairs; pair++)
      if (!criteria[pair]!.match(ranges[pair]![index] ?? null, ctx)) {
        matchesAllCriteria = false;
        break;
      }
    if (matchesAllCriteria) count++;
  }
  return count;
}
