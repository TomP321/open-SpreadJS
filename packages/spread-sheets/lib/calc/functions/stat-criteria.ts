import { Args, EvalContext } from '../evaluate.ts';
import {
  ScalarValue,
  Value,
  ReferenceValue,
  error,
  ErrorCode,
  dateToSerial,
  parseNumberText,
  normalizeNumber,
} from '../values.ts';
import { entries, makeCriterion, matchesCriterion } from './common.ts';
import { mean } from './stat-moments.ts';

function criteriaRanges(
  args: Args,
  ctx: EvalContext,
): { source: ScalarValue[]; sum: ScalarValue[] } {
  const source = [...entries(args, ctx, 0)].map((entry) => entry.value);
  let sum: ScalarValue[];
  if (args.count >= 3)
    sum = [...entries(args, ctx, 2)].map((entry) => entry.value);
  else sum = source;
  return { source, sum };
}

export function aggregateIf(
  args: Args,
  ctx: EvalContext,
  mode: 'average' | 'sum' | 'max' | 'min',
): Value {
  /* TASK 124 (measured): AVERAGEIF's range and average_range must be references. */
  if (!(args.value(0) instanceof ReferenceValue)) return error(ErrorCode.value);
  if (args.count >= 3 && !(args.value(2) instanceof ReferenceValue))
    return error(ErrorCode.value);
  const { source, sum } = criteriaRanges(args, ctx);
  const criterion = makeCriterion(args.scalar(1));
  const selected: number[] = [];
  for (let index = 0; index < source.length; index++) {
    const candidate = source[index]!;
    if (mode === 'average') {
      // SpreadJS only considers genuinely numeric cells for AVERAGEIF.
      if (typeof candidate !== 'number' && !(candidate instanceof Date))
        continue;
    }
    if (!matchesCriterion(criterion, candidate, ctx)) continue;
    const value = sum[index];
    if (value === undefined || value === null) continue;
    switch (true) {
      case typeof value === 'number':
        selected.push(value);
        break;
      case value instanceof Date:
        selected.push(dateToSerial(value));
        break;
      case typeof value === 'boolean':
        if (mode === 'sum') selected.push(value ? 1 : 0);
        break;
      case typeof value === 'string':
        if (mode === 'sum') {
          const parsed = parseNumberText(value);
          if (parsed !== undefined) selected.push(parsed);
        }
        break;
    }
  }
  if (!selected.length) return mode === 'average' ? error(ErrorCode.div0) : 0;
  switch (mode) {
    case 'average':
      return normalizeNumber(mean(selected));
    case 'sum':
      return normalizeNumber(selected.reduce((sum, value) => sum + value, 0));
    case 'max':
      return Math.max(...selected);
    default:
      return Math.min(...selected);
  }
}

export function aggregateIfs(
  args: Args,
  ctx: EvalContext,
  mode: 'average' | 'sum' | 'max' | 'min',
): Value {
  /* TASK 124 (measured): AVERAGEIFS/MAXIFS/MINIFS require references for every range. */
  if (!(args.value(0) instanceof ReferenceValue)) return error(ErrorCode.value);
  for (let pair = 0; pair < Math.floor((args.count - 1) / 2); pair++)
    if (!(args.value(pair * 2 + 1) instanceof ReferenceValue))
      return error(ErrorCode.value);
  const values = [...entries(args, ctx, 0)].map((entry) => entry.value);
  const pairs = Math.floor((args.count - 1) / 2);
  const criteria = Array.from({ length: pairs }, (_, index) =>
    makeCriterion(args.scalar(index * 2 + 2)),
  );
  const ranges = Array.from({ length: pairs }, (_, index) =>
    [...entries(args, ctx, index * 2 + 1)].map((entry) => entry.value),
  );
  const selected: number[] = [];
  for (let index = 0; index < values.length; index++) {
    let matchesAllCriteria = true;
    for (let pair = 0; pair < pairs; pair++) {
      if (!criteria[pair]!.match(ranges[pair]![index] ?? null, ctx)) {
        matchesAllCriteria = false;
        break;
      }
    }
    if (!matchesAllCriteria) continue;
    const value = values[index];
    if (typeof value === 'number') selected.push(value);
    else if (value instanceof Date) selected.push(dateToSerial(value));
    else if (typeof value === 'string') {
      const parsed = parseNumberText(value);
      if (parsed !== undefined) selected.push(parsed);
    }
  }
  if (!selected.length) return mode === 'average' ? error(ErrorCode.div0) : 0;
  switch (mode) {
    case 'average':
      return normalizeNumber(mean(selected));
    case 'sum':
      return normalizeNumber(selected.reduce((sum, value) => sum + value, 0));
    case 'max':
      return Math.max(...selected);
    default:
      return Math.min(...selected);
  }
}
