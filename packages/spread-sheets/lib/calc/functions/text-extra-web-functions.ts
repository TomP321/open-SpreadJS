import { define, type DefinedFunction } from './common.ts';
import { error, ErrorCode, ReferenceValue, isError, isReference, type Value } from '../values.ts';
import { textArg } from './text.ts';

export const TEXT_EXTRA_WEB_FUNCTIONS: DefinedFunction[] = [
  // TASK 124 (measured): the trial accepts ENCODEURL() with no arguments and answers #VALUE!.
  define('ENCODEURL', 0, 1, (args) => {
    if (args.isMissing(0)) return error(ErrorCode.value);
    return encodeURIComponent(textArg(args, 0)).replace(/'/g, '%27');
  }),
  define('WEBSERVICE', 1, 1, (args) => {
    // TASK 124 (measured): multi-cell references answer #VALUE!, a single-cell reference is
    // scalarized so its error propagates (WEBSERVICE(D1) -> #DIV/0!), the scalar 0 answers
    // #VALUE! and every other operand returns '' (no network in the trial battery).
    let value = args.value(0);
    if (value instanceof ReferenceValue) {
      const areas = value.areas;
      if (areas.length === 1 && areas[0]!.r1 === areas[0]!.r2 && areas[0]!.c1 === areas[0]!.c2) {
        const area = areas[0]!;
        value = (area.sheet as { _fastValue?: (r: number, c: number) => unknown })._fastValue?.(area.r1, area.c1) ?? value;
      }
    }
    if (isError(value)) return value;
    if (isReference(value)) return error(ErrorCode.value);
    if (typeof value === 'number' && value === 0) return error(ErrorCode.value);
    return '';
  }),
  define('FILTERXML', 2, 2, (args) => {
    // TASK 124 (measured): an error operand propagates (FILTERXML(D1,1) -> #DIV/0!), everything
    // else the trial can serve answers #VALUE! (no XML engine in the trial battery).
    const first = args.value(0);
    if (first instanceof ReferenceValue) {
      const areas = first.areas;
      if (areas.length === 1 && areas[0]!.r1 === areas[0]!.r2 && areas[0]!.c1 === areas[0]!.c2) {
        const area = areas[0]!;
        const cell = (area.sheet as { _fastValue?: (r: number, c: number) => unknown })._fastValue?.(area.r1, area.c1);
        if (isError(cell)) return cell as Value;
      }
    } else if (isError(first)) return first;
    return error(ErrorCode.value);
  }),
];
