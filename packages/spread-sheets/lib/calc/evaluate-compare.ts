import { ScalarValue, CalcError, dateToSerial, compareText } from './values.ts';

export type CompareResult = -1 | 0 | 1;

function valueRank(value: ScalarValue): number {
  if (typeof value === 'boolean') return 2;
  if (typeof value === 'string') return 1;
  if (value instanceof Date) return 0;
  return 0;
}

/** Excel style comparison with blank handling. */
export function compareValues(left: ScalarValue, right: ScalarValue): CompareResult | CalcError {
  if (left instanceof CalcError) return left;
  if (right instanceof CalcError) return right;
  if (left === null && right === null) return 0;
  if (left === null) {
    if (typeof right === 'string') left = '';
    else if (typeof right === 'boolean') left = 0;
    else left = 0;
  }
  if (right === null) {
    if (typeof left === 'string') right = '';
    else if (typeof left === 'boolean') right = 0;
    else right = 0;
  }
  const leftRank = valueRank(left);
  const rightRank = valueRank(right);
  if (leftRank !== rightRank) return leftRank < rightRank ? -1 : 1;
  if (typeof left === 'number' && typeof right === 'number') return left === right ? 0 : left < right ? -1 : 1;
  if (left instanceof Date || right instanceof Date) {
    const a = left instanceof Date ? dateToSerial(left) : (left as number);
    const b = right instanceof Date ? dateToSerial(right) : (right as number);
    return a === b ? 0 : a < b ? -1 : 1;
  }
  if (typeof left === 'string' && typeof right === 'string') {
    const result = compareText(left, right);
    return result < 0 ? -1 : result > 0 ? 1 : 0;
  }
  if (typeof left === 'boolean' && typeof right === 'boolean') return left === right ? 0 : left ? 1 : -1;
  return 0;
}
