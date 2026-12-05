import { Args, raiseError } from '../evaluate.ts';
import { Value, error, ErrorCode, isError } from '../values.ts';
import { textScalar, scalarToText, argValue } from './table-internal-scalar.ts';

// ---- the REGEX family (SpreadJS docs: REGEX(text, pattern, [flags?])) ----------

export function regexTestImpl(args: Args, strict: boolean): Value {
  const text = textScalar(args, 0);
  const pattern = textScalar(args, 1);
  if (!text.ok) return text.error;
  if (!pattern.ok) return pattern.error;
  if (
    strict &&
    (typeof text.value !== 'string' || typeof pattern.value !== 'string')
  )
    return error(ErrorCode.value);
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
  if (isError(value)) raiseError(value);
  if (value === null) return '';
  if (typeof value === 'boolean') return value ? 'i' : '';
  if (typeof value === 'number') return String(Math.trunc(value)); // JS RegExp flags are letters; numbers match none, like the trial
  return String(value);
}

export function regexExtractImpl(args: Args, strict: boolean): Value {
  const text = textScalar(args, 0);
  const pattern = textScalar(args, 1);
  if (!text.ok) return text.error;
  if (!pattern.ok) return pattern.error;
  if (
    strict &&
    (typeof text.value !== 'string' || typeof pattern.value !== 'string')
  )
    return error(ErrorCode.value);
  const flags = args.isMissing(2) ? '' : coerceFlags(args);
  if (flags === undefined) return error(ErrorCode.value);
  let re: RegExp;
  try {
    re = new RegExp(
      String(pattern.value),
      flags.includes('g') ? flags : flags + 'g',
    );
  } catch {
    return error(ErrorCode.value);
  }
  const matches = scalarToText(text.value).match(re);
  if (!matches) return error(ErrorCode.na); // measured: no match answers #N/A
  return matches;
}

export function regexReplaceImpl(args: Args, strict: boolean): Value {
  const text = textScalar(args, 0);
  const pattern = textScalar(args, 1);
  const replacement = textScalar(args, 2);
  if (!text.ok) return text.error;
  if (!pattern.ok) return pattern.error;
  if (!replacement.ok) return replacement.error;
  if (
    strict &&
    (typeof text.value !== 'string' ||
      typeof pattern.value !== 'string' ||
      typeof replacement.value !== 'string')
  )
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
    if (typeof occurrence !== 'number' && typeof occurrence !== 'boolean')
      return error(ErrorCode.value);
    // measured: REGEXREPLACE(1,2,3,4,5) answers #VALUE!
    if (typeof occurrence === 'number' && Math.trunc(occurrence) > 3)
      return error(ErrorCode.value);
  }
  if (!args.isMissing(4) && strict) return error(ErrorCode.value);
  return scalarToText(text.value).replace(re, scalarToText(replacement.value));
}
