import {
  Value,
  ReferenceValue,
  CalcArray,
  CalcError,
  isError,
  error,
  ErrorCode,
} from '../values.ts';
import { Args } from '../evaluate.ts';

export function isReference(value: Value): boolean {
  return (
    value instanceof ReferenceValue ||
    value instanceof CalcArray ||
    Array.isArray(value)
  );
}

/** Evaluate an argument; thrown errors become error values. TASK 124 (measured): the trial's
 * table/report helpers scalarize a single-cell reference (CHILDREN(D1,1) -> #DIV/0!), while
 * multi-cell references stay references (#VALUE!). */
export function argValue(args: Args, index: number): Value {
  const value = args.safe(index);
  if (value instanceof ReferenceValue && value.areas.length === 1) {
    const area = value.areas[0]!;
    if (area.r1 === area.r2 && area.c1 === area.c2) {
      // The fast cell accessor returns unknown; the legacy helper passes through
      // the scalar payload without validation or conversion.
      return (area.sheet._fastValue?.(area.r1, area.c1) ?? value) as Value;
    }
  }
  return value;
}

// ---- scalar coercion helpers (all measured) -------------------------------------

type Coerced = { ok: true; value: Value } | { ok: false; error: CalcError };

/** Coerce like the trial's text-ish helpers: references answer #VALUE!, errors propagate. */
export function textScalar(args: Args, index: number): Coerced {
  const value = argValue(args, index);
  if (isError(value)) return { ok: false, error: value };
  if (isReference(value) || value === null)
    return { ok: false, error: error(ErrorCode.value) };
  if (typeof value === 'string') return { ok: true, value };
  if (typeof value === 'number' || typeof value === 'boolean')
    return { ok: true, value };
  return { ok: false, error: error(ErrorCode.value) };
}

export function scalarToText(value: Value | null): string {
  if (value === null) return '';
  if (typeof value === 'number') return String(value);
  if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
  return String(value);
}
