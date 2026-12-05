import { define, type DefinedFunction } from './common.ts';
import {
  error,
  ErrorCode,
  ReferenceValue,
  isError,
  CalcArray,
} from '../values.ts';

export const LOOKUP_SELECTION_FUNCTIONS: DefinedFunction[] = [
  define(
    'CHOOSE',
    2,
    255,
    (args, _ctx) => {
      const index = args.number(0);
      if (index < 1 || index >= args.count) return error(ErrorCode.value);
      return args.value(Math.trunc(index));
    },
    { lazy: true },
  ),
  define('HYPERLINK', 1, 2, (args, _ctx) => {
    // TASK 124 (measured): HYPERLINK(url) shows the url as text; with a friendly name the
    // value is returned uncoerced (HYPERLINK(1,2) -> 2 as a number); references answer
    // #VALUE! and an error argument propagates.
    for (let index = 0; index < 2 && index < args.count; index++) {
      let value: unknown = args.value(index);
      if (value instanceof ReferenceValue) {
        const areas = value.areas;
        // TASK 124 (measured): a single-cell reference is scalarized (HYPERLINK(D1,1) -> #DIV/0!).
        if (
          areas.length === 1 &&
          areas[0]!.r1 === areas[0]!.r2 &&
          areas[0]!.c1 === areas[0]!.c2
        ) {
          const area = areas[0]!;
          value = area.sheet._fastValue?.(area.r1, area.c1) ?? value;
        }
      }
      if (isError(value)) return value;
      if (value instanceof ReferenceValue || value instanceof CalcArray)
        return error(ErrorCode.value);
    }
    if (args.isMissing(1)) return args.text(0);
    const friendly = args.value(1);
    if (typeof friendly === 'number') return friendly;
    if (typeof friendly === 'boolean') return friendly ? 'TRUE' : 'FALSE';
    return args.text(1);
  }),
];
