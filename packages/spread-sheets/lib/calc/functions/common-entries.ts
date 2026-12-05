import { ScalarValue, Args, EvalContext, MISSING } from '../evaluate.ts';
import { ReferenceValue, CalcArray } from '../values.ts';

export interface Entry {
  value: ScalarValue;
  fromReference: boolean;
  fromArray?: boolean;
}

/** Iterates an argument expanding references and arrays into scalar values. */
export function* entries(
  args: Args,
  ctx: EvalContext,
  index: number,
): Iterable<Entry> {
  const value = args.value(index);
  if (value === MISSING) {
    yield { value: null, fromReference: false };
    return;
  }
  if (value instanceof ReferenceValue) {
    for (const area of value.areas)
      for (let row = area.r1; row <= area.r2; row++)
        for (let col = area.c1; col <= area.c2; col++)
          // Raw worksheet storage is unknown; the iterator preserves uncoerced cell values.
          yield {
            value: area.sheet._fastValue(row, col) as ScalarValue,
            fromReference: true,
          };
    return;
  }
  if (value instanceof CalcArray) {
    for (const row of value.array)
      // CalcArray stores Value variants; preserve the scalar iterator contract without coercion.
      for (const item of row)
        yield {
          value: item as ScalarValue,
          fromReference: true,
          fromArray: true,
        };
    return;
  }
  if (value instanceof ReferenceValue) return;
  // The legacy scalar iterator passes through even non-scalar argument variants.
  yield { value: value as ScalarValue, fromReference: false };
}

/** Iterates every value of every argument. */
export function* allEntries(
  args: Args,
  ctx: EvalContext,
  start = 0,
): Iterable<Entry> {
  for (let index = start; index < args.count; index++)
    yield* entries(args, ctx, index);
}

export function* rangeEntries(
  args: Args,
  ctx: EvalContext,
  start: number,
  end: number,
): Iterable<Entry> {
  for (let index = start; index < end; index++)
    yield* entries(args, ctx, index);
}
