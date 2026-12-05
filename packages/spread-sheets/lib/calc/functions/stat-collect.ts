import { Args, EvalContext, raiseError, raise } from '../evaluate.ts';
import { allEntries } from './common.ts';
import {
  isError,
  dateToSerial,
  parseNumberText,
  ErrorCode,
  ReferenceValue,
  CalcArray,
  CalcError,
  error,
  ScalarValue,
} from '../values.ts';

type Mode = 'all' | 'numbers' | 'a';

/** Collects values for descriptive statistics. */
export function collect(args: Args, ctx: EvalContext, mode: Mode): number[] {
  const result: number[] = [];
  for (const entry of allEntries(args, ctx)) {
    const value = entry.value;
    if (isError(value)) raiseError(value);
    if (value === null) continue;
    switch (true) {
      case typeof value === 'number':
        result.push(value);
        break;
      case value instanceof Date:
        result.push(dateToSerial(value));
        break;
      case typeof value === 'boolean':
        if (mode === 'all' || mode === 'a') result.push(value ? 1 : 0);
        break;
      case typeof value === 'string':
        if (mode === 'all') {
          const parsed = parseNumberText(value);
          if (parsed !== undefined) result.push(parsed);
        } else if (mode === 'a') result.push(0);
        else if (!entry.fromReference) raise(ErrorCode.value);
        break;
    }
  }
  return result;
}

export function flattenValues(
  args: Args,
  ctx: EvalContext,
  index: number,
): number[] {
  const array = args.array(index);
  // TASK 124 (measured): a DIRECT scalar text argument that does not parse answers
  // #VALUE! (CORREL("foo",1) -> #VALUE!), while unparseable text inside a reference is ignored.
  const direct = args.value(index);
  const isDirectScalar =
    !(direct instanceof ReferenceValue) &&
    !(direct instanceof CalcArray) &&
    !direct === undefined;
  const values: number[] = [];
  for (let row = 0; row < array.rowCount; row++)
    for (let col = 0; col < array.colCount; col++) {
      const value = numericOrUndefined(array.at(row, col));
      if (value !== undefined) values.push(value);
      else if (isDirectScalar) {
        const cell = array.at(row, col);
        if (typeof cell === 'string') raise(ErrorCode.value);
      }
    }
  void ctx;
  return values;
}

export function collectPairs(
  args: Args,
  ctx: EvalContext,
): { x: number[]; y: number[] } | CalcError {
  const left = flattenValues(args, ctx, 0);
  const right = flattenValues(args, ctx, 1);
  // TASK 124 (measured): differently sized arguments answer #N/A (COVAR(A1:A3,1) -> #N/A).
  if (left.length !== right.length) return error(ErrorCode.na);
  return { x: left, y: right };
}

function numericOrUndefined(value: ScalarValue): number | undefined {
  if (value === null) return undefined;
  if (typeof value === 'number') return value;
  if (value instanceof Date) return dateToSerial(value);
  if (typeof value === 'boolean') return value ? 1 : 0;
  if (typeof value === 'string') return parseNumberText(value);
  if (isError(value)) raiseError(value);
  return undefined;
}
