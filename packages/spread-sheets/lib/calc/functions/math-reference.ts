import { Args } from '../evaluate.ts';
import { ReferenceValue } from '../values.ts';

/** TASK 124 (measured): true when any argument is a two-dimensional reference. */
export function has2DReference(args: Args): boolean {
  for (let index = 0; index < args.count; index++) {
    const value = args.value(index);
    if (
      value instanceof ReferenceValue &&
      value.areas.some((area) => area.r2 > area.r1 && area.c2 > area.c1)
    )
      return true;
  }
  return false;
}
