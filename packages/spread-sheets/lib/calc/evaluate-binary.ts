import {
  ScalarValue,
  CalcError,
  ErrorThrown,
  normalizeNumber,
  error,
  ErrorCode,
} from './values.ts';
import { textOf, arithmeticNumber, excelPower } from './evaluate-arithmetic.ts';
import { compareValues } from './evaluate-compare.ts';

export function applyBinaryScalar(
  op: string,
  left: ScalarValue,
  right: ScalarValue,
): ScalarValue {
  if (left instanceof CalcError) return left;
  if (right instanceof CalcError) return right;
  switch (op) {
    case '&':
      return textOf(left) + textOf(right);
    case '=':
    case '<>':
    case '<':
    case '>':
    case '<=':
    case '>=': {
      const comparison = compareValues(left, right);
      if (comparison instanceof CalcError) return comparison;
      switch (op) {
        case '=':
          return comparison === 0;
        case '<>':
          return comparison !== 0;
        case '<':
          return comparison < 0;
        case '>':
          return comparison > 0;
        case '<=':
          return comparison <= 0;
        default:
          return comparison >= 0;
      }
    }
    default:
      break;
  }
  let a: number;
  let b: number;
  try {
    a = arithmeticNumber(left);
    b = arithmeticNumber(right);
  } catch (thrown) {
    if (thrown instanceof ErrorThrown) return thrown.value;
    throw thrown;
  }
  switch (op) {
    case '+':
      return normalizeNumber(a + b);
    case '-':
      return normalizeNumber(a - b);
    case '*':
      return normalizeNumber(a * b);
    case '/':
      if (b === 0) return error(ErrorCode.div0);
      return normalizeNumber(a / b);
    case '^': {
      const result = excelPower(a, b);
      return typeof result === 'number' ? normalizeNumber(result) : result;
    }
    default:
      return error(ErrorCode.value);
  }
}
