import { define, type DefinedFunction } from './common.ts';
import {
  argValue,
  isReference,
  scalarToText,
} from './table-internal-scalar.ts';
import { isError, error, ErrorCode, parseNumberText } from '../values.ts';

export const TABLE_INTERNAL_SCALAR_FUNCTIONS: DefinedFunction[] = [
  // CALCULATE(value, flag): evaluates its first argument (errors propagate, references
  // are not scalars -> #VALUE!) and returns the second argument (measured battery).
  define('CALCULATE', 2, 2, (args) => {
    const first = argValue(args, 0);
    if (isError(first)) return first;
    if (isReference(first)) return error(ErrorCode.value);
    return argValue(args, 1);
  }),
  // REFRESH(value[, type, flag]): returns the first scalar argument (measured: REFRESH(1,2,3) = 1,
  // REFRESH("foo","bar") = "foo", references #VALUE!, errors propagate).
  define('REFRESH', 1, 3, (args) => {
    const first = argValue(args, 0);
    if (isError(first)) return first;
    if (isReference(first)) return error(ErrorCode.value);
    return first;
  }),
  // FILTERJSON(value): passes numbers through, non-numeric text answers #VALUE! (measured).
  define('FILTERJSON', 1, 1, (args) => {
    const value = argValue(args, 0);
    if (isError(value)) return value;
    if (isReference(value)) return error(ErrorCode.value);
    if (typeof value === 'number') return value;
    if (value === null) return 0;
    const parsed = parseNumberText(String(value));
    return parsed !== undefined ? parsed : error(ErrorCode.value);
  }),
  // PHI: the standard normal probability density (PHI(1) = 0.241970724519143, PHI(0) = 0.398942280401433).
  define('PHI', 1, 1, (args) => {
    const x = args.number(0);
    return Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI);
  }),
  // DBCS: full-width conversion (measured: DBCS(1) = "１", DBCS("foo") = "ｆｏｏ", DBCS(0) = "").
  define('DBCS', 1, 1, (args) => {
    const value = argValue(args, 0);
    if (isError(value)) return value;
    if (isReference(value)) return error(ErrorCode.value);
    // TASK 124 (measured): DBCS(0) answers "" (the trial formats a zero payload as empty).
    if (value === 0) return '';
    const text = scalarToText(value);
    let out = '';
    for (const ch of text) {
      const code = ch.charCodeAt(0);
      if (code === 0x20) out += '\u3000';
      else if (code >= 0x21 && code <= 0x7e)
        out += String.fromCharCode(code - 0x21 + 0xff01);
      else out += ch;
    }
    return out;
  }),
  // DATEPART: strict date scalar; measured answers "" for every valid battery input.
  define('DATEPART', 2, 3, (args) => {
    const date = argValue(args, 0);
    if (isError(date)) return date;
    if (isReference(date)) return error(ErrorCode.value);
    if (typeof date === 'string' && parseNumberText(date) === undefined)
      return error(ErrorCode.value);
    return '';
  }),
  // EURO: retired instrument helper; measured: scalar -> #NUM!, reference -> #VALUE!, errors propagate.
  define('EURO', 1, 1, (args) => {
    const value = argValue(args, 0);
    if (isError(value)) return value;
    if (isReference(value)) return error(ErrorCode.value);
    return error(ErrorCode.num);
  }),
];
