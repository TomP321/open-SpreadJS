import { Args } from '../evaluate.ts';
import { Value, isError, error, ErrorCode } from '../values.ts';
import {
  textScalar,
  argValue,
  isReference,
  scalarToText,
} from './table-internal-scalar.ts';
import { define, type DefinedFunction } from './common.ts';

function prefixSuffix(args: Args, start: boolean): Value {
  const text = textScalar(args, 0);
  const pattern = textScalar(args, 1);
  if (!text.ok) return text.error;
  if (!pattern.ok) return pattern.error;
  if (!args.isMissing(2)) {
    const tail = argValue(args, 2);
    if (isError(tail)) return tail;
    if (isReference(tail)) return error(ErrorCode.value);
    if (typeof tail === 'number' && Math.abs(tail) >= 1e10)
      return error(ErrorCode.na); // measured (0,-1,1e10) -> #N/A
  }
  const source = scalarToText(text.value);
  const search = scalarToText(pattern.value);
  return start ? source.startsWith(search) : source.endsWith(search);
}

function uuidV4(): string {
  const bytes = new Uint8Array(16);
  const cryptoObject = globalThis.crypto;
  if (cryptoObject?.getRandomValues) cryptoObject.getRandomValues(bytes);
  else for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
  bytes[6] = (bytes[6]! & 0x0f) | 0x40;
  bytes[8] = (bytes[8]! & 0x3f) | 0x80;
  const hex: string[] = [];
  for (const byte of bytes) hex.push(byte.toString(16).padStart(2, '0'));
  return `${hex.slice(0, 4).join('')}-${hex.slice(4, 6).join('')}-${hex.slice(6, 8).join('')}-${hex.slice(8, 10).join('')}-${hex.slice(10, 16).join('')}`;
}

export const TABLE_INTERNAL_UTILITY_FUNCTIONS: DefinedFunction[] = [
  // SJS.STARTWITH / SJS.ENDWITH(text, text, [tail]): measured: numbers coerce to text and
  // compare; a tail argument beyond the safe text range answers #N/A; references #VALUE!.
  define('SJS.STARTWITH', 2, 3, (args) => prefixSuffix(args, true)),
  define('SJS.ENDWITH', 2, 3, (args) => prefixSuffix(args, false)),
  // SJS.FISCALYEAR(serial, [startMonth]): measured SJS.FISCALYEAR(1,2) = 1969,
  // SJS.FISCALYEAR(0,-1) = 1970 — the trial interprets the serial as JavaScript
  // milliseconds and subtracts one year when the month is before the fiscal start.
  define('SJS.FISCALYEAR', 1, 2, (args) => {
    const value = argValue(args, 0);
    if (isError(value)) return value;
    if (isReference(value)) return error(ErrorCode.value);
    const date = new Date(typeof value === 'number' ? value : Number.NaN);
    const year = date.getFullYear();
    if (Number.isNaN(year)) return Number.NaN; // measured: SJS.FISCALYEAR("foo","bar") = NaN (numeric)
    const fiscalStart = args.isMissing(1) ? 1 : args.number(1);
    return year - (date.getMonth() + 1 < fiscalStart ? 1 : 0);
  }),
  // SJS.UUID(): random v4 identifier (measured: scalar args are ignored, references #VALUE!).
  define('SJS.UUID', 0, 1, (args) => {
    if (!args.isMissing(0)) {
      const value = argValue(args, 0);
      if (isError(value)) return value;
      if (isReference(value)) return error(ErrorCode.value);
    }
    return uuidV4();
  }),
  // SJS.DISTINCTCOUNT: internal sparkline/percentile helper; measured: always 0 (no propagation).
  define('SJS.DISTINCTCOUNT', 1, 3, () => 0),
  // PROPERTY(object, name): measured outside a table: text -> #N/A, everything else #VALUE!, errors propagate.
  define('PROPERTY', 2, 2, (args) => {
    const first = argValue(args, 0);
    if (isError(first)) return first;
    if (typeof first === 'string' && !isReference(first))
      return error(ErrorCode.na);
    return error(ErrorCode.value);
  }),
];
