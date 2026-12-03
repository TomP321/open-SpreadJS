import { define, type DefinedFunction } from './common.ts';
import { error, ErrorCode } from '../values.ts';
import { toRoman, fromRoman } from './math-roman.ts';

export const MATH_CONVERSION_FUNCTIONS: DefinedFunction[] = [
  define('ROMAN', 1, 2, (args) => {
    const value = Math.trunc(args.number(0));
    if (value < 0 || value > 3999) return error(ErrorCode.value);
    // TASK 124 (measured): a form argument outside 0..4 answers #VALUE! (ROMAN(0,-1) -> #VALUE!).
    if (!args.isMissing(1)) {
      const form = Math.trunc(args.number(1));
      if (form < 0 || form > 4) return error(ErrorCode.value);
    }
    return toRoman(value);
  }),
  define('ARABIC', 1, 1, (args) => {
    const text = args.text(0).trim();
    if (!text) return 0;
    return fromRoman(text);
  }),
  define('BASE', 2, 3, (args) => {
    const value = Math.trunc(args.number(0));
    const radix = Math.trunc(args.number(1));
    const minLength = args.isMissing(2) ? 0 : Math.trunc(args.number(2));
    if (value < 0 || radix < 2 || radix > 36) return error(ErrorCode.num);
    if (minLength < 0 || minLength > 255) return error(ErrorCode.num);
    let text = value.toString(radix);
    while (text.length < minLength) text = '0' + text;
    return text;
  }),
  define('DECIMAL', 2, 2, (args) => {
    const text = args.text(0).trim();
    const radix = Math.trunc(args.number(1));
    if (radix < 2 || radix > 36 || !text) return error(ErrorCode.num);
    if (!/^[0-9a-zA-Z]+$/.test(text)) return error(ErrorCode.num);
    const value = parseInt(text, radix);
    if (Number.isNaN(value)) return error(ErrorCode.num);
    return value;
  }),
];
