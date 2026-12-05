import { Args, EvalContext } from '../evaluate.ts';
import {
  Value,
  ReferenceValue,
  error,
  ErrorCode,
  ScalarValue,
  normalizeNumber,
} from '../values.ts';
import { entries, makeCriterion } from './common.ts';
import { sumValue } from './math-criteria.ts';

export function multiCriteria(
  args: Args,
  ctx: EvalContext,
  mode: 'sum' | 'average' | 'max' | 'min' | 'count',
): Value {
  const first = [...entries(args, ctx, 0)];
  /* TASK 124 (measured): SUMIFS/AVERAGEIFS/COUNTIFS/MAXIFS/MINIFS require references for the
   * sum range and every criteria range. */
  if (!(args.value(0) instanceof ReferenceValue)) return error(ErrorCode.value);
  for (let pair = 0; pair < Math.floor((args.count - 1) / 2); pair++)
    if (!(args.value(pair * 2 + 1) instanceof ReferenceValue))
      return error(ErrorCode.value);
  const criteriaPairs = Math.floor((args.count - 1) / 2);
  const criteria: ReturnType<typeof makeCriterion>[] = [];
  for (let pair = 0; pair < criteriaPairs; pair++) {
    criteria.push(makeCriterion(args.scalar(pair * 2 + 2)));
  }
  void first;
  let sumEntries: ScalarValue[] | undefined;
  if (
    mode === 'sum' ||
    mode === 'average' ||
    mode === 'max' ||
    mode === 'min'
  ) {
    sumEntries = [...entries(args, ctx, 0)].map((entry) => entry.value);
  }
  const reference = [...entries(args, ctx, 1)].map((entry) => entry.value);
  const selected: number[] = [];
  for (let index = 0; index < reference.length; index++) {
    let matchesAllCriteria = true;
    for (let pair = 0; pair < criteriaPairs; pair++) {
      const values = [...entries(args, ctx, pair * 2 + 1)];
      const candidate = values[index]?.value ?? null;
      if (!criteria[pair]!.match(candidate, ctx)) {
        matchesAllCriteria = false;
        break;
      }
    }
    if (!matchesAllCriteria) continue;
    if (mode === 'count') {
      selected.push(1);
      continue;
    }
    const value = sumEntries?.[index] ?? null;
    const numeric = sumValue(value);
    if (numeric !== undefined) selected.push(numeric);
  }
  if (mode === 'count') return selected.length;
  if (!selected.length)
    return mode === 'sum' || mode === 'max' || mode === 'min'
      ? 0
      : error(ErrorCode.div0);
  switch (mode) {
    case 'sum':
      return normalizeNumber(selected.reduce((sum, value) => sum + value, 0));
    case 'average':
      return normalizeNumber(
        selected.reduce((sum, value) => sum + value, 0) / selected.length,
      );
    case 'max':
      return Math.max(...selected);
    default:
      return Math.min(...selected);
  }
}
