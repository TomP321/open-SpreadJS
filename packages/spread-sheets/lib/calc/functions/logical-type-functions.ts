import { define, type DefinedFunction } from './common.ts';
import { ScalarValue, ReferenceValue, CalcArray, isError, isArray, Value, error, ErrorCode } from '../values.ts';
import { scalarOf, dateSerial, valueType } from './logical-scalar.ts';

export const LOGICAL_TYPE_FUNCTIONS: DefinedFunction[] = [
  define('N', 1, 1, (args, ctx) => {
    // TASK 124 (measured): N flattens a reference to its FIRST cell (N(A1:A3) -> 1, N(B1:C3) -> 4).
    const raw = args.value(0);
    let value: ScalarValue;
    if (raw instanceof ReferenceValue && raw.areas.length) {
      const area = raw.areas[0]!;
      value = ctx.host.getCellValue(area.sheet, area.r1, area.c1) as ScalarValue;
    } else if (raw instanceof CalcArray) value = raw.at(0, 0) as ScalarValue;
    else value = scalarOf(ctx, raw);
    if (isError(value)) return value;
    if (value === null) return 0;
    if (typeof value === 'number') return value;
    if (typeof value === 'boolean') return value ? 1 : 0;
    if (value instanceof Date) return dateSerial(value);
    return 0;
  }),
  define('T', 1, 1, (args, ctx) => {
    // TASK 124 (measured): the trial's T returns '' for anything non-text, including
    // references and error cells (T(A1:A3) -> '', T(D1) -> '').
    const value = scalarOf(ctx, args.value(0));
    if (typeof value === 'string') return value;
    return '';
  }),
  define('TYPE', 1, 1, (args, ctx) => {
    const raw = args.value(0);
    if (isError(raw)) return 16;
    if (isArray(raw)) return 64;
    if (raw instanceof ReferenceValue) {
      const value = scalarOf(ctx, raw);
      return valueType(value);
    }
    return valueType(raw as ScalarValue);
  }),
  define('ERROR.TYPE', 1, 1, (args, ctx) => {
    // TASK 124 (measured): ERROR.TYPE scalarises its argument first: a non-intersecting
    // multi-cell reference becomes #VALUE! and answers 3; a single-cell reference resolves
    // (ERROR.TYPE(D1) -> 2).
    let value = args.value(0) as Value;
    if (value instanceof ReferenceValue || value instanceof CalcArray) value = scalarOf(ctx, value);
    if (!isError(value)) return error(ErrorCode.na);
    const codes: Record<string, number> = {
      '#NULL!': 1,
      '#DIV/0!': 2,
      '#VALUE!': 3,
      '#REF!': 4,
      '#NAME?': 5,
      '#NUM!': 6,
      '#N/A': 7,
      '#SPILL!': 9,
      '#CALC!': 14,
    };
    return codes[value.error] ?? error(ErrorCode.na);
  }),
];
