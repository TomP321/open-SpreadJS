import { define, type DefinedFunction } from './common.ts';
import { textArg, flattenText } from './text-arguments.ts';
import { CalcArray, ReferenceValue, isError, Value } from '../values.ts';

export const TEXT_CONCAT_FUNCTIONS: DefinedFunction[] = [
  define('CONCATENATE', 1, 255, (args) => {
    const parts: string[] = [];
    for (let index = 0; index < args.count; index++) parts.push(textArg(args, index));
    return parts.join('');
  }),
  define('CONCAT', 1, 255, (args, ctx) => flattenText(args, ctx, 0).join('')),
  define('TEXTJOIN', 2, 255, (args, ctx) => {
    // TASK 124 (measured): a multi-cell reference delimiter behaves as an empty delimiter
    // (TEXTJOIN(A1:A3,1,2) -> "2"); a single-cell reference is scalarized and its error
    // propagates (TEXTJOIN(D1,1,2) -> #DIV/0!).
    const rawDelimiter = args.value(0);
    let delimiter: string;
    if (rawDelimiter instanceof CalcArray) delimiter = '';
    else if (rawDelimiter instanceof ReferenceValue) {
      const areas = rawDelimiter.areas;
      const single = areas.length === 1 && areas[0]!.r1 === areas[0]!.r2 && areas[0]!.c1 === areas[0]!.c2;
      if (!single) delimiter = '';
      else {
        const area = areas[0]!;
        const cell = (area.sheet as { _fastValue?: (r: number, c: number) => unknown })._fastValue?.(area.r1, area.c1);
        if (isError(cell)) return cell as Value;
        delimiter = cell === null || cell === undefined ? '' : textArg(args, 0);
      }
    } else delimiter = textArg(args, 0);
    const ignoreEmpty = args.boolean(1);
    const parts = flattenText(args, ctx, 2).filter((part) => !ignoreEmpty || part !== '');
    return parts.join(delimiter);
  }),
];
