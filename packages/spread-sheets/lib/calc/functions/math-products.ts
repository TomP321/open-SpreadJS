import {
  ScalarValue,
  isError,
  CalcError,
  parseNumberText,
  error,
  ErrorCode,
  dateToSerial,
  normalizeNumber,
  Value,
} from '../values.ts';
import { Args, EvalContext } from '../evaluate.ts';
import { sumValue } from './math-criteria.ts';
import { numeric } from './common.ts';

export function applyProduct(a: ScalarValue, b: ScalarValue): ScalarValue {
  if (isError(a)) return a;
  if (isError(b)) return b;
  const toNumberValue = (value: ScalarValue): number | CalcError => {
    if (value === null) return 0;
    if (typeof value === 'number') return value;
    if (typeof value === 'boolean') return value ? 1 : 0;
    if (typeof value === 'string') {
      const parsed = parseNumberText(value);
      return parsed === undefined ? error(ErrorCode.value) : parsed;
    }
    if (value instanceof Date) return dateToSerial(value);
    return error(ErrorCode.value);
  };
  const left = toNumberValue(a);
  const right = toNumberValue(b);
  if (isError(left)) return left;
  if (isError(right)) return right;
  return normalizeNumber(left * right);
}

export function pairAggregate(
  args: Args,
  ctx: EvalContext,
  combine: (a: number, b: number) => number,
): Value {
  // TASK 124 (measured): a direct text operand that cannot parse answers #VALUE!
  // (SUMXMY2("foo","bar") -> #VALUE!), while references keep their skip-text behaviour.
  for (const index of [0, 1]) {
    const raw = args.value(index);
    if (typeof raw === 'string') {
      const parsed = parseNumberText(raw);
      if (parsed === undefined) return error(ErrorCode.value);
    } else if (isError(raw)) return raw;
  }
  const left = args.array(0);
  const right = args.array(1);
  if (left.rowCount !== right.rowCount || left.colCount !== right.colCount)
    return error(ErrorCode.na);
  let sum = 0;
  for (let r = 0; r < left.rowCount; r++)
    for (let c = 0; c < left.colCount; c++) {
      const a = sumValue(left.at(r, c));
      const b = sumValue(right.at(r, c));
      if (a !== undefined && b !== undefined) sum += combine(a, b);
    }
  void ctx;
  return numeric(sum);
}
