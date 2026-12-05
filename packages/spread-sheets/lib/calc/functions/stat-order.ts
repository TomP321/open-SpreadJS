import {
  CalcError,
  error,
  ErrorCode,
  normalizeNumber,
  Value,
  CalcArray,
  dateToSerial,
  parseNumberText,
  isError,
} from '../values.ts';
import { Args, EvalContext } from '../evaluate.ts';
import { numbers, NUMBER_MODES } from './common.ts';

export function percentile(
  values: number[],
  p: number,
  exclusive: boolean,
): number | CalcError {
  const sorted = [...values].sort((a, b) => a - b);
  if (!sorted.length) return error(ErrorCode.num);
  if (p < 0 || p > 1) return error(ErrorCode.num);
  if (exclusive) {
    const rank = p * (sorted.length + 1);
    if (rank < 1 || rank > sorted.length) return error(ErrorCode.num);
    const lower = Math.floor(rank);
    const upper = Math.ceil(rank);
    if (lower === upper) return sorted[lower - 1]!;
    return normalizeNumber(
      sorted[lower - 1]! +
        (rank - lower) * (sorted[upper - 1]! - sorted[lower - 1]!),
    );
  }
  const rank = p * (sorted.length - 1);
  const lower = Math.floor(rank);
  const upper = Math.ceil(rank);
  if (lower === upper) return sorted[lower]!;
  return normalizeNumber(
    sorted[lower]! + (rank - lower) * (sorted[upper]! - sorted[lower]!),
  );
}

function rankOf(
  values: number[],
  target: number,
  ascending: boolean,
  average: boolean,
): number | CalcError {
  const sorted = [...values].sort((a, b) => (ascending ? a - b : b - a));
  const first = sorted.indexOf(target);
  if (first < 0) return error(ErrorCode.na);
  if (!average) return first + 1;
  let last = first;
  while (last + 1 < sorted.length && sorted[last + 1] === target) last++;
  return normalizeNumber((first + 1 + last + 1) / 2);
}

export function modeNumbers(values: number[], multiple: boolean): Value {
  const counts = new Map<number, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  let best = 1;
  for (const count of counts.values()) best = Math.max(best, count);
  if (best < 2) return error(ErrorCode.na);
  const modes: number[] = [];
  for (const value of values) {
    if (counts.get(value) === best && !modes.includes(value)) modes.push(value);
  }
  modes.sort((a, b) => a - b);
  if (multiple) return new CalcArray(modes.map((value) => [value]));
  return modes[0]!;
}

/** The RANK target: a number, a date (as its serial), a boolean (as 0/1) or a numeric TEXT. */
function numericScalar(value: unknown): number | undefined {
  if (typeof value === 'number') return value;
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (value instanceof Date) return dateToSerial(value);
  if (typeof value === 'string') return parseNumberText(value);
  return undefined;
}

export function rankArgs(
  args: Args,
  ctx: EvalContext,
  average: boolean,
): Value {
  /* TASK 155 item 9 (probes `.probe/t155/e-trial.json` `rank_semantics`, `d-trial.json`
   * `rank_follow`, `a-before.json` `rank_text`): the trial coerces a TEXT target too —
   * `RANK("5",A1:A10)` = 4 while `RANK("abc",…)` = #VALUE!. Inside the reference a numeric TEXT
   * joins the ranking (`RANK(A3,A1:A10)` = 8 with a numeric-text "5" in A1:A10) and an unparseable
   * text counts as 0 (`RANK(3,A1:A12)` = 5 with the "abc" cell in the range, i.e. the zeros rank
   * first ascending). Booleans take no part — exactly like the pre-fix behaviour. */
  const rawTarget = args.scalar(0);
  if (rawTarget === null || rawTarget === undefined) return error(ErrorCode.na); // `RANK(D1,…)` with an empty D1
  const target = numericScalar(rawTarget);
  if (target === undefined) return error(ErrorCode.value);
  const values = numbers(
    args,
    ctx,
    { ...NUMBER_MODES.average, refText: 'zero' },
    1,
    2,
  );
  const order = args.isMissing(2) ? 0 : Math.trunc(args.number(2));
  const result = rankOf(values, target, order !== 0, average);
  return isError(result) ? result : result;
}
