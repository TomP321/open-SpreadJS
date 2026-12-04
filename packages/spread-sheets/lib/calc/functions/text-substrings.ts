import { define, type DefinedFunction } from './common.ts';
import { textArg, integerArg } from './text-arguments.ts';
import { error, ErrorCode } from '../values.ts';

export const TEXT_SUBSTRING_FUNCTIONS: DefinedFunction[] = [
  define('LEFT', 1, 2, (args) => {
    const text = textArg(args, 0);
    const count = integerArg(args, 1, 1);
    if (count < 0) return error(ErrorCode.value);
    return [...text].slice(0, count).join('');
  }),
  define('RIGHT', 1, 2, (args) => {
    const text = textArg(args, 0);
    const count = integerArg(args, 1, 1);
    if (count < 0) return error(ErrorCode.value);
    if (count === 0) return '';
    return [...text].slice(-count).join('');
  }),
  define('MID', 3, 3, (args) => {
    const text = textArg(args, 0);
    const start = Math.trunc(args.number(1));
    const count = Math.trunc(args.number(2));
    if (start < 1 || count < 0) return error(ErrorCode.value);
    return [...text].slice(start - 1, start - 1 + count).join('');
  }),
  define('LEN', 1, 1, (args) => [...textArg(args, 0)].length),
  define('TRIM', 1, 1, (args) => textArg(args, 0).replace(/\s+/g, ' ').trim()),
  define('UPPER', 1, 1, (args) => textArg(args, 0).toUpperCase()),
  define('LOWER', 1, 1, (args) => textArg(args, 0).toLowerCase()),
  define('PROPER', 1, 1, (args) => {
    const text = textArg(args, 0).toLowerCase();
    let result = '';
    let capitalize = true;
    for (const char of text) {
      if (/[a-z\u00c0-\u024f]/.test(char)) {
        result += capitalize ? char.toUpperCase() : char;
        capitalize = false;
      } else {
        result += char;
        capitalize = !/[0-9']/.test(char);
      }
    }
    return result;
  }),
];
