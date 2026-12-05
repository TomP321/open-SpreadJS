import type { BuiltinFunction } from '../evaluate.ts';
import { ErrorCode, ImageExValue, error } from '../values.ts';

/** `=IMAGE(src, [alt], [sizing], [height], [width])` — picture in a cell. */
export const IMAGE_FUNCTIONS: BuiltinFunction[] = [
  {
    name: 'IMAGE',
    min: 1,
    max: 10,
    evaluate(args) {
      // TASK 124 (measured): a numeric/boolean src answers #VALUE! (IMAGE(1,2,3) -> #VALUE!).
      const raw = args.value(0);
      if (typeof raw === 'number' || typeof raw === 'boolean')
        return error(ErrorCode.value);
      return new ImageExValue({
        src: args.text(0),
        alt: args.count > 1 ? args.text(1) : '',
        sizing: args.count > 2 ? args.integer(2) : 0,
        height: args.count > 3 ? args.number(3) : 0,
        width: args.count > 4 ? args.number(4) : 0,
      });
    },
  },
];
