import { ScalarValue, CalcError, dateToSerial, compareText } from './values.ts';

export type CompareResult = -1 | 0 | 1;

function valueRank(value: ScalarValue): number {
  if (typeof value === 'boolean') return 2;
  if (typeof value === 'string') return 1;
  if (value instanceof Date) return 0;
  return 0;
}

/** Excel style comparison with blank handling. */
export function compareValues(
  left: ScalarValue,
  right: ScalarValue,
): CompareResult | CalcError {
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
  if (typeof left === 'number' && typeof right === 'number') {
    if (left === right) return 0;
    return left < right ? -1 : 1;
  }
  if (left instanceof Date || right instanceof Date) {
    // Rank zero also contains extension values; keep the existing JS comparison
    // (including their coercion), rather than introducing a numeric conversion.
    const leftSerial =
      left instanceof Date ? dateToSerial(left) : (left as number);
    const rightSerial =
      right instanceof Date ? dateToSerial(right) : (right as number);
    if (leftSerial === rightSerial) return 0;
    return leftSerial < rightSerial ? -1 : 1;
  }
  if (typeof left === 'string' && typeof right === 'string') {
    const result = compareText(left, right);
    if (result < 0) return -1;
    return result > 0 ? 1 : 0;
  }
  if (typeof left === 'boolean' && typeof right === 'boolean') {
    if (left === right) return 0;
    return left ? 1 : -1;
  }
  return 0;
}
