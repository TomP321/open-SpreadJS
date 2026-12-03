import { Args, EvalContext, raiseError } from '../evaluate.ts';
import { CalcArray, ScalarValue, compareText, dateToSerial, isError, numberToText, parseNumberText } from '../values.ts';
import { wildcardToRegExp } from './common.ts';

export function matrixOf(args: Args, ctx: EvalContext, index: number): CalcArray {
  return args.array(index);
}

/** Excel style lookup comparison (numbers before text before booleans). */
export function lookupCompare(a: ScalarValue, b: ScalarValue): number {
  const rank = (value: ScalarValue) => {
    if (typeof value === 'boolean') return 3;
    if (typeof value === 'string') return 2;
    return 1;
  };
  const rankA = rank(a);
  const rankB = rank(b);
  if (rankA !== rankB) return rankA - rankB;
  if (typeof a === 'number' && typeof b === 'number') return a === b ? 0 : a < b ? -1 : 1;
  if (typeof a === 'string' && typeof b === 'string') return compareText(a, b);
  if (a instanceof Date || b instanceof Date) {
    const x = a instanceof Date ? dateToSerial(a) : (a as number);
    const y = b instanceof Date ? dateToSerial(b) : (b as number);
    return x === y ? 0 : x < y ? -1 : 1;
  }
  if (typeof a === 'boolean' && typeof b === 'boolean') return a === b ? 0 : a ? 1 : -1;
  return 0;
}

export function exactMatch(candidate: ScalarValue, lookup: ScalarValue, wildcard: boolean): boolean {
  if (isError(candidate) || isError(lookup)) return false;
  if (lookup === null) return candidate === null;
  if (typeof lookup === 'string' && wildcard && /[*?~]/.test(lookup)) {
    const regexp = wildcardToRegExp(lookup);
    if (typeof candidate === 'string') return regexp.test(candidate);
    if (typeof candidate === 'number') return regexp.test(numberToText(candidate));
    if (typeof candidate === 'boolean') return regexp.test(candidate ? 'TRUE' : 'FALSE');
    return false;
  }
  if (typeof lookup === 'number') {
    if (typeof candidate === 'number') return candidate === lookup;
    if (candidate instanceof Date) return dateToSerial(candidate) === lookup;
    if (typeof candidate === 'string') {
      const parsed = parseNumberText(candidate);
      return parsed !== undefined && parsed === lookup;
    }
    return false;
  }
  if (typeof lookup === 'string') {
    if (typeof candidate === 'string') return candidate.toLowerCase() === lookup.toLowerCase();
    if (typeof candidate === 'number') return numberToText(candidate).toLowerCase() === lookup.toLowerCase();
    return false;
  }
  if (typeof lookup === 'boolean') return candidate === lookup;
  return false;
}

export function approximateIndex(
  values: ScalarValue[],
  lookup: ScalarValue,
  mode: 'ascending' | 'descending' | 'next-smaller' | 'next-larger',
): number {
  let best = -1;
  for (let index = 0; index < values.length; index++) {
    const candidate = values[index]!;
    if (isError(candidate)) raiseError(candidate);
    const comparison = lookupCompare(candidate, lookup);
    const usable =
      mode === 'ascending' || mode === 'next-smaller'
        ? comparison <= 0
        : mode === 'descending'
          ? comparison >= 0
          : comparison >= 0;
    if (!usable) continue;
    if (best < 0) best = index;
    else {
      const previous = values[best]!;
      if (mode === 'next-larger') {
        if (lookupCompare(candidate, previous) < 0) best = index;
      } else if (lookupCompare(candidate, previous) > 0) best = index;
    }
  }
  return best;
}
