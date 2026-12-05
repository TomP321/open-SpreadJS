import { Args, EvalContext } from '../evaluate.ts';
import { Value, error, ErrorCode, normalizeNumber } from '../values.ts';
import { collectNumbers } from './stat-extra-collect.ts';
import { varianceOf, mean } from './stat-extra-moments.ts';
import { incompleteBeta, chiSquareCdf } from './special.ts';

export function tTest(args: Args, ctx: EvalContext): Value {
  const left = collectNumbers(args, ctx, 0);
  const right = collectNumbers(args, ctx, 1);
  const tails = Math.trunc(args.number(2));
  const type = Math.trunc(args.number(3));
  if (tails !== 1 && tails !== 2) return error(ErrorCode.num);
  if (left.length < 2 || right.length < 2) return error(ErrorCode.div0);
  const n1 = left.length;
  const n2 = right.length;
  let statistic: number;
  let df: number;
  switch (type) {
    case 1: {
      if (n1 !== n2) return error(ErrorCode.na);
      const differences = left.map((value, index) => value - right[index]!);
      const stats = varianceOf(differences);
      if (stats.variance === 0) return error(ErrorCode.div0);
      statistic = stats.mean / Math.sqrt(stats.variance / n1);
      df = n1 - 1;
      break;
    }
    case 2: {
      const v1 = varianceOf(left).variance;
      const v2 = varianceOf(right).variance;
      df = n1 + n2 - 2;
      statistic =
        (mean(left) - mean(right)) /
        Math.sqrt(((n1 - 1) * v1 + (n2 - 1) * v2) / df) /
        Math.sqrt(1 / n1 + 1 / n2);
      break;
    }
    case 3: {
      const v1 = varianceOf(left).variance / n1;
      const v2 = varianceOf(right).variance / n2;
      statistic = (mean(left) - mean(right)) / Math.sqrt(v1 + v2);
      df = (v1 + v2) ** 2 / (v1 ** 2 / (n1 - 1) + v2 ** 2 / (n2 - 1));
      break;
    }
    default:
      return error(ErrorCode.num);
  }
  const probability = tCdfTwoTailed(statistic, df);
  return normalizeNumber(tails === 1 ? probability / 2 : probability);
}

function tCdfTwoTailed(t: number, df: number): number {
  // 2 * P(T > |t|)
  const x = df / (df + t * t);
  return incompleteBeta(x, df / 2, 0.5);
}

export function chiTest(args: Args, ctx: EvalContext): Value {
  // TASK 124 (measured): flatten both arguments (references coerce text/booleans), size
  // mismatch answers #N/A, degrees of freedom = pairs - 1 (CHISQ.TEST(A1:A3,B1:B3) -> 0.01786342...).
  const observed = collectNumbers(args, ctx, 0);
  const expected = collectNumbers(args, ctx, 1);
  if (observed.length !== expected.length) return error(ErrorCode.na);
  let statistic = 0;
  for (let index = 0; index < observed.length; index++) {
    const e = expected[index]!;
    if (e === 0) continue;
    statistic += (observed[index]! - e) ** 2 / e;
  }
  const df = observed.length - 1;
  if (df < 1) return error(ErrorCode.na);
  return normalizeNumber(1 - chiSquareCdf(statistic, df));
}
