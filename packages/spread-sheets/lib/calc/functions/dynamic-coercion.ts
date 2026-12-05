import { EvalContext, Args, raiseError, raise } from '../evaluate.ts';
import {
  Value,
  error,
  ErrorCode,
  CalcArray,
  isError,
  parseNumberText,
  ScalarValue,
} from '../values.ts';

export function gate(ctx: EvalContext): Value | undefined {
  // TASK 115 (official trial probe): a legacy CSE array formula (`setArrayFormula`, xlsx
  // `t="array"`) evaluates the dynamic functions EVEN with the workbook's
  // `allowDynamicArray` off — the trial materialises `=UNIQUE()` in the array range
  // (dumps `off-frm`/`ours-frm`). Only a scalar (implicit-intersection) context rejects
  // them with `#NAME?`.
  return ctx.arrayMode || ctx.host.allowDynamicArray()
    ? undefined
    : error(ErrorCode.name);
}

export function arrayOf(
  args: Args,
  ctx: EvalContext,
  index: number,
): CalcArray {
  return args.array(index);
}

export function toNumbers(array: CalcArray): number[][] {
  const result: number[][] = [];
  for (let row = 0; row < array.rowCount; row++) {
    const line: number[] = [];
    for (let col = 0; col < array.colCount; col++) {
      const value = array.at(row, col);
      if (isError(value)) raiseError(value);
      switch (typeof value) {
        case 'number':
          line.push(value);
          break;
        case 'boolean':
          line.push(value ? 1 : 0);
          break;
        case 'string': {
          const parsed = parseNumberText(value);
          if (parsed === undefined) raise(ErrorCode.value);
          line.push(parsed);
          break;
        }
        default:
          line.push(0);
      }
    }
    result.push(line);
  }
  return result;
}

export function truthy(value: ScalarValue): boolean {
  if (value === null) return false;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  if (typeof value === 'string') {
    if (value.toUpperCase() === 'TRUE') return true;
    if (value.toUpperCase() === 'FALSE') return false;
    const parsed = parseNumberText(value);
    return parsed !== undefined && parsed !== 0;
  }
  return false;
}

export function gatedByDynamicArrays(ctx: EvalContext): Value | undefined {
  return gate(ctx);
}
