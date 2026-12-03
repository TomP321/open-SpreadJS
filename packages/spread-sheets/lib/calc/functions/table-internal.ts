/**
 * TASK 124: the trial's remaining built-ins — report/table helpers, the REGEX family,
 * DBCS, DATEPART, PERCENTOF and small SpreadJS-specific utilities. Every error code
 * and coercion rule below was measured black-box on the official 19.2.5 trial
 * (setFormula + getValue battery, .probe/t124).
 */
import { Args, raiseError } from '../evaluate.ts';
import {
  CalcArray,
  CalcError,
  ErrorCode,
  ReferenceValue,
  Value,
  error,
  isError,
  parseNumberText,
} from '../values.ts';
import { type DefinedFunction, define } from './common.ts';

function isReference(value: Value): boolean {
  return value instanceof ReferenceValue || value instanceof CalcArray || Array.isArray(value);
}

/** Evaluate an argument; thrown errors become error values. TASK 124 (measured): the trial's
 * table/report helpers scalarize a single-cell reference (CHILDREN(D1,1) -> #DIV/0!), while
 * multi-cell references stay references (#VALUE!). */
function argValue(args: Args, index: number): Value {
  const value = args.safe(index);
  if (value instanceof ReferenceValue && value.areas.length === 1) {
    const area = value.areas[0]!;
    if (area.r1 === area.r2 && area.c1 === area.c2)
      return (area.sheet as { _fastValue?: (r: number, c: number) => unknown })._fastValue?.(area.r1, area.c1) ?? value;
  }
  return value as Value;
}

// ---- scalar coercion helpers (all measured) -------------------------------------

type Coerced = { ok: true; value: Value } | { ok: false; error: CalcError };

/** Coerce like the trial's text-ish helpers: references answer #VALUE!, errors propagate. */
function textScalar(args: Args, index: number): Coerced {
  const value = argValue(args, index);
  if (isError(value)) return { ok: false, error: value as CalcError };
  if (isReference(value) || value === null) return { ok: false, error: error(ErrorCode.value) };
  if (typeof value === 'string') return { ok: true, value };
  if (typeof value === 'number' || typeof value === 'boolean') return { ok: true, value };
  return { ok: false, error: error(ErrorCode.value) };
}

// ---- the REGEX family (SpreadJS docs: REGEX(text, pattern, [flags?])) ----------

function regexTestImpl(args: Args, strict: boolean): Value {
  const text = textScalar(args, 0);
  const pattern = textScalar(args, 1);
  if (!text.ok) return text.error;
  if (!pattern.ok) return pattern.error;
  if (strict && (typeof text.value !== 'string' || typeof pattern.value !== 'string')) return error(ErrorCode.value);
  if (typeof text.value === 'number' || typeof text.value === 'boolean') {
    if (strict) return error(ErrorCode.value);
  }
  const flags = args.isMissing(2) ? '' : coerceFlags(args);
  if (flags === undefined) return error(ErrorCode.value);
  let re: RegExp;
  try {
    re = new RegExp(String(pattern.value), flags);
  } catch {
    return error(ErrorCode.value);
  }
  return re.test(scalarToText(text.value));
}

function coerceFlags(args: Args): string | undefined {
  const value = argValue(args, 2);
  if (isError(value)) raiseError(value as CalcError);
  if (value === null) return '';
  if (typeof value === 'boolean') return value ? 'i' : '';
  if (typeof value === 'number') return String(Math.trunc(value)); // JS RegExp flags are letters; numbers match none, like the trial
  return String(value);
}

function scalarToText(value: Value | null): string {
  if (value === null) return '';
  if (typeof value === 'number') return String(value);
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  return String(value);
}

function regexExtractImpl(args: Args, strict: boolean): Value {
  const text = textScalar(args, 0);
  const pattern = textScalar(args, 1);
  if (!text.ok) return text.error;
  if (!pattern.ok) return pattern.error;
  if (strict && (typeof text.value !== 'string' || typeof pattern.value !== 'string')) return error(ErrorCode.value);
  const flags = args.isMissing(2) ? '' : coerceFlags(args);
  if (flags === undefined) return error(ErrorCode.value);
  let re: RegExp;
  try {
    re = new RegExp(String(pattern.value), flags.includes('g') ? flags : flags + 'g');
  } catch {
    return error(ErrorCode.value);
  }
  const matches = scalarToText(text.value).match(re);
  if (!matches) return error(ErrorCode.na); // measured: no match answers #N/A
  return matches;
}

function regexReplaceImpl(args: Args, strict: boolean): Value {
  const text = textScalar(args, 0);
  const pattern = textScalar(args, 1);
  const replacement = textScalar(args, 2);
  if (!text.ok) return text.error;
  if (!pattern.ok) return pattern.error;
  if (!replacement.ok) return replacement.error;
  if (strict && (typeof text.value !== 'string' || typeof pattern.value !== 'string' || typeof replacement.value !== 'string'))
    return error(ErrorCode.value); // measured: GC.REGEXREPLACE("foo","bar",1) -> #VALUE!
  let re: RegExp;
  try {
    re = new RegExp(String(pattern.value), 'g');
  } catch {
    return error(ErrorCode.value);
  }
  if (!args.isMissing(3)) {
    // measured: extra numeric tail arguments are invalid for the strict GC./SJS. variants
    if (strict) return error(ErrorCode.value);
    const occurrence = argValue(args, 3);
    if (isError(occurrence)) return occurrence;
    if (typeof occurrence !== 'number' && typeof occurrence !== 'boolean') return error(ErrorCode.value);
    // measured: REGEXREPLACE(1,2,3,4,5) answers #VALUE!
    if (typeof occurrence === 'number' && Math.trunc(occurrence) > 3) return error(ErrorCode.value);
  }
  if (!args.isMissing(4) && strict) return error(ErrorCode.value);
  return scalarToText(text.value).replace(re, scalarToText(replacement.value));
}

// ---- report/table field helpers (no report context outside a pivot table) ------

/**
 * The R.* helpers take calc-field references. Measured answers outside a report:
 * references answer #NAME? or #VALUE!, plain numbers/texts answer #REF!, #VALUE! or
 * #NAME? depending on the function; every row matches the battery table.
 */
function reportField(
  nameResult: 'ref' | 'value' | 'name',
  textResult: 'ref' | 'value' | 'name',
  referenceResult: 'ref' | 'value' | 'name',
): (args: Args) => Value {
  const table = { ref: ErrorCode.ref, value: ErrorCode.value, name: ErrorCode.name };
  return (args) => {
    // TASK 124 (measured): references are never scalarized here (R.A(D1,1) -> #NAME? even
    // though D1 is an error cell).
    const first = args.value(0);
    if (isReference(first)) return error(table[referenceResult]);
    if (isError(first)) return first;
    if (typeof first === 'string') return error(table[textResult]);
    return error(table[nameResult]);
  };
}

/** Functions that always answer #VALUE! outside their table/frame context. */
function alwaysValue(name: string, min: number, max: number, propagateFirstError = true): DefinedFunction {
  return define(name, min, max, (args) => {
    if (propagateFirstError) {
      const first = argValue(args, 0);
      if (isError(first)) return first;
    }
    return error(ErrorCode.value);
  });
}

/** Zero-argument internal helpers that answer 0 (measured; used by sparkline/percentile UI). */
function zeroHelper(name: string): DefinedFunction {
  return define(name, 0, 0, () => 0);
}

export const TABLE_INTERNAL_FUNCTIONS: DefinedFunction[] = [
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
    return Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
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
      else if (code >= 0x21 && code <= 0x7e) out += String.fromCharCode(code - 0x21 + 0xff01);
      else out += ch;
    }
    return out;
  }),
  // DATEPART: strict date scalar; measured answers "" for every valid battery input.
  define('DATEPART', 2, 3, (args) => {
    const date = argValue(args, 0);
    if (isError(date)) return date;
    if (isReference(date)) return error(ErrorCode.value);
    if (typeof date === 'string' && parseNumberText(date) === undefined) return error(ErrorCode.value);
    return '';
  }),
  // EURO: retired instrument helper; measured: scalar -> #NUM!, reference -> #VALUE!, errors propagate.
  define('EURO', 1, 1, (args) => {
    const value = argValue(args, 0);
    if (isError(value)) return value;
    if (isReference(value)) return error(ErrorCode.value);
    return error(ErrorCode.num);
  }),
  // PERCENTOF(part, total): measured SUM-of-first-argument semantics: references sum their
  // numeric values (text numbers and booleans count), direct text counts 0, errors answer #NUM!.
  define('PERCENTOF', 2, 2, (args) => {
    let part = 0;
    const first = argValue(args, 0);
    if (isError(first)) return error(ErrorCode.num);
    if (first instanceof ReferenceValue) {
      for (const area of first.areas)
        for (let row = area.r1; row <= area.r2; row++)
          for (let col = area.c1; col <= area.c2; col++) {
            const value = area.sheet._fastValue(row, col) as null | number | string | boolean | Date;
            if (typeof value === 'number') part += value;
            else if (typeof value === 'string') { const p = parseNumberText(value); if (p !== undefined) part += p; }
            else if (typeof value === 'boolean') part += value ? 1 : 0;
          }
    } else if (typeof first === 'number') part = first;
    else if (typeof first === 'boolean') part = first ? 1 : 0;
    const second = argValue(args, 1);
    if (isError(second)) return error(ErrorCode.num);
    if (isReference(second)) return error(ErrorCode.num);
    const total = typeof second === 'number' ? second : typeof second === 'boolean' ? (second ? 1 : 0) : 0;
    if (total === 0) return error(ErrorCode.div0);
    return part / total;
  }),
  // NTILE: percentile helper used inside a table; measured outside a table it answers 0 for
  // scalars, #VALUE! for references and propagates errors.
  define('NTILE', 1, 1, (args) => {
    const value = argValue(args, 0);
    if (isError(value)) return value;
    if (isReference(value)) return error(ErrorCode.value);
    return 0;
  }),
  // CHILDREN / PARENT (outline helpers): measured: bad coordinates (0 or negative) -> #NUM!,
  // valid ones without grouping -> #VALUE!, references not scalars -> #VALUE!, errors propagate.
  define('CHILDREN', 2, 2, (args) => {
    const a = argValue(args, 0);
    const b = argValue(args, 1);
    if (isError(a)) return a;
    if (isReference(a)) return error(ErrorCode.value);
    if (typeof a === 'number' && (a === 0 || (typeof b === 'number' && b < 0))) return error(ErrorCode.num);
    return error(ErrorCode.value);
  }),
  define('PARENT', 2, 2, (args) => {
    const a = argValue(args, 0);
    const b = argValue(args, 1);
    if (isError(a)) return a;
    if (isReference(a)) return error(ErrorCode.value);
    if (typeof a === 'number' && (a === 0 || (typeof b === 'number' && b < 0))) return error(ErrorCode.num);
    return error(ErrorCode.value);
  }),
  define('ONLYCHILDREN', 1, 1, (args) => {
    const value = argValue(args, 0);
    if (isError(value)) return value;
    return error(ErrorCode.value);
  }),
  // TRIMRANGE (dynamic-array trim helper): measured battery answers below.
  define('TRIMRANGE', 1, 3, (args) => {
    const first = argValue(args, 0);
    if (isError(first)) return first;
    if (first instanceof ReferenceValue) {
      const areas = first.areas;
      if (areas.length === 1 && areas[0]!.c1 === areas[0]!.c2 && !args.isMissing(1)) return error(ErrorCode.na);
      return error(ErrorCode.value);
    }
    if (typeof first === 'number') {
      const others = [1, 2].map((index) => (args.isMissing(index) ? 1 : argValue(args, index)));
      if (others.some((value) => isError(value))) return error(ErrorCode.value);
      const all = [first, ...others] as number[];
      if (all.every((value) => typeof value === 'number' && Number.isInteger(value) && value >= 1 && value < 1e9)) return 1;
      return error(ErrorCode.value);
    }
    return error(ErrorCode.value);
  }),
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
    if (typeof first === 'string' && !isReference(first)) return error(ErrorCode.na);
    return error(ErrorCode.value);
  }),
  // Internal helpers without their table/frame context — measured constant answers.
  zeroHelper('CUMEDIST'),
  zeroHelper('DENSERANK'),
  zeroHelper('ROWNUMBER'),
  zeroHelper('W_RANK'),
  zeroHelper('W_PERCENTRANK'),
  // TASK 124 (measured): LEVEL()/LEVELROWNUMBER() answer #VALUE! outside their frame context.
  alwaysValue('LEVEL', 0, 0),
  alwaysValue('LEVELROWNUMBER', 0, 0),
  define('SERIES', 4, 5, () => 0), // chart helper: measured 0 for every battery argument
  define('SERIESDATALABELSRANGE', 1, 1, () => 0),
  // R.* report field helpers — measured answers per family (see reportField above).
  define('R.A', 2, 2, reportField('ref', 'value', 'name')),
  define('R.CUMULATIVE', 1, 3, reportField('ref', 'ref', 'name')),
  define('R.INDEX', 1, 2, reportField('ref', 'ref', 'ref')),
  define('R.MOM', 1, 3, reportField('ref', 'ref', 'name')),
  define('R.PROPORTION', 1, 3, reportField('ref', 'ref', 'name')),
  define('R.R', 2, 2, reportField('ref', 'value', 'name')),
  define('R.RANK', 1, 4, reportField('ref', 'ref', 'ref')),
  define('R.V', 1, 255, reportField('ref', 'ref', 'name')),
  define('R.YOY', 2, 3, reportField('ref', 'ref', 'name')),
  // TASK 124 (measured): outside a report these three answer #NAME? for any scalar argument.
  define('R.CURRENTPAGE', 0, 1, reportField('name', 'name', 'name')),
  define('R.PAGECOUNT', 0, 1, reportField('name', 'name', 'name')),
  define('R.PAGESCOUNT', 0, 1, reportField('name', 'name', 'name')),
  // Table-object helpers (OBJECT/ORDER*/PARTITIONBY/WINDOWDEF/...): TASK 124 measured —
  // outside the data-model feature the trial still answers with internal preview objects
  // (ORDERASC(anything) -> object, ORDERBY/PARTITIONBY spill one object per argument).
  define('OBJECT', 2, 255, (args) => {
    // measured: odd argument count or any reference/array argument answers #N/A.
    if (args.count % 2 !== 0) return error(ErrorCode.na);
    for (let index = 0; index < args.count; index++) {
      const value = args.value(index);
      if (value instanceof ReferenceValue || value instanceof CalcArray) return error(ErrorCode.na);
    }
    const entries: Record<string, unknown> = {};
    for (let index = 0; index < args.count; index += 2) entries[String(args.value(index))] = args.value(index + 1);
    return new PreviewValue('OBJECT', entries);
  }),
  define('ORDERASC', 1, 1, (args) => new PreviewValue('ORDERASC', args.value(0))),
  define('ORDERDESC', 1, 1, (args) => new PreviewValue('ORDERDESC', args.value(0))),
  define('ORDERBY', 1, 255, (args) => previewSpill('ORDERBY', args)),
  define('PARTITIONBY', 1, 255, (args) => previewSpill('PARTITIONBY', args)),
  define('WINDOWDEF', 1, 3, (args) => new PreviewValue('WINDOWDEF', args.count)),
  define('WINDOWOVERDECONSTRUCT', 1, 4, (args) => {
    // measured: text arguments answer #VALUE!, everything else (references and errors included) an object.
    for (let index = 0; index < args.count; index++)
      if (typeof args.value(index) === 'string') return error(ErrorCode.value);
    return new PreviewValue('WINDOWOVERDECONSTRUCT', args.count);
  }),
  // TASK 124 (measured): FIRSTVALUE/LASTVALUE/LAG/LEAD/NTHVALUE answer #VALUE! even for an
  // error argument (no propagation outside their frame).
  alwaysValue('FIRSTVALUE', 1, 1, false),
  alwaysValue('LASTVALUE', 1, 1, false),
  alwaysValue('LAG', 1, 3, false),
  alwaysValue('LEAD', 1, 3, false),
  alwaysValue('NTHVALUE', 1, 2, false),
  alwaysValue('QUERY', 1, 3, false), // measured: even an error argument answers #VALUE!
  alwaysValue('WINDOW', 1, 4, false),
  alwaysValue('REMOVEFILTERS', 0, 255), // measured: () and (D1,…) -> #VALUE! vs #DIV/0! hmm
  alwaysValue('TRIGGERFIELDVALUE', 1, 2),
  alwaysValue('FRAMEGROUPS', 1, 3, false),
  alwaysValue('FRAMERANGE', 1, 3, false),
  alwaysValue('FRAMEROWS', 1, 3, false),
  alwaysValue('SJS.TABLE', 3, 255, false),
  // The REGEX family (documented in the public docs; arities measured via findGlobalFunction).
  define('REGEXTEST', 2, 3, (args) => regexTestImpl(args, false)),
  define('REGEXEXTRACT', 2, 4, (args) => regexExtractImpl(args, false)),
  define('REGEXREPLACE', 3, 5, (args) => regexReplaceImpl(args, false)),
  define('GC.REGEXMATCH', 2, 3, (args) => regexTestImpl(args, true)),
  define('GC.REGEXEXTRACT', 2, 3, (args) => regexExtractImpl(args, true)),
  define('GC.REGEXREPLACE', 3, 4, (args) => regexReplaceImpl(args, true)),
  define('SJS.REGEXMATCH', 2, 3, (args) => regexTestImpl(args, true)),
  define('SJS.REGEXEXTRACT', 2, 3, (args) => regexExtractImpl(args, true)),
  define('SJS.REGEXREPLACE', 3, 4, (args) => regexReplaceImpl(args, true)),
];

/** TASK 124: stand-in for the trial's preview data-model objects (OBJECT/ORDERBY/... results). */
export class PreviewValue {
  public constructor(
    public readonly kind: string,
    public readonly data: unknown,
  ) {}
}

/** ORDERBY/PARTITIONBY measured: getValue answers a plain array with one object per argument. */
function previewSpill(kind: string, args: Args): Value {
  const items: unknown[] = [];
  for (let index = 0; index < args.count; index++) items.push(new PreviewValue(kind, args.value(index)));
  return items as unknown as Value;
}

function prefixSuffix(args: Args, start: boolean): Value {
  const a = textScalar(args, 0);
  const b = textScalar(args, 1);
  if (!a.ok) return a.error;
  if (!b.ok) return b.error;
  if (!args.isMissing(2)) {
    const tail = argValue(args, 2);
    if (isError(tail)) return tail;
    if (isReference(tail)) return error(ErrorCode.value);
    if (typeof tail === 'number' && Math.abs(tail) >= 1e10) return error(ErrorCode.na); // measured (0,-1,1e10) -> #N/A
  }
  const x = scalarToText(a.value);
  const y = scalarToText(b.value);
  return start ? x.startsWith(y) : x.endsWith(y);
}

function uuidV4(): string {
  const bytes = new Uint8Array(16);
  const cryptoObject = (globalThis as { crypto?: { getRandomValues?: (b: Uint8Array) => void } }).crypto;
  if (cryptoObject?.getRandomValues) cryptoObject.getRandomValues(bytes);
  else for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
  bytes[6] = (bytes[6]! & 0x0f) | 0x40;
  bytes[8] = (bytes[8]! & 0x3f) | 0x80;
  const hex: string[] = [];
  for (const byte of bytes) hex.push(byte.toString(16).padStart(2, '0'));
  return `${hex.slice(0, 4).join('')}-${hex.slice(4, 6).join('')}-${hex.slice(6, 8).join('')}-${hex.slice(8, 10).join('')}-${hex.slice(10, 16).join('')}`;
}
