import { define, type DefinedFunction } from './common.ts';
import { textArg, integerArg } from './text-arguments.ts';
import { searchText, substitute } from './text-search.ts';
import { error, ErrorCode } from '../values.ts';

export const TEXT_EDIT_FUNCTIONS: DefinedFunction[] = [
  define('FIND', 2, 3, (args) => {
    const needle = textArg(args, 0);
    const haystack = textArg(args, 1);
    const start = integerArg(args, 2, 1);
    const found = searchText(haystack, needle, start, false);
    return found < 0 ? error(ErrorCode.value) : found;
  }),
  define('SEARCH', 2, 3, (args) => {
    const needle = textArg(args, 0);
    const haystack = textArg(args, 1);
    const start = integerArg(args, 2, 1);
    const found = searchText(haystack, needle, start, true);
    return found < 0 ? error(ErrorCode.value) : found;
  }),
  define('SUBSTITUTE', 3, 4, (args) => {
    const text = textArg(args, 0);
    const oldText = textArg(args, 1);
    const newText = textArg(args, 2);
    const instance = args.isMissing(3) ? undefined : Math.trunc(args.number(3));
    return substitute(text, oldText, newText, instance);
  }),
  define('REPLACE', 4, 4, (args) => {
    const text = textArg(args, 0);
    const start = Math.trunc(args.number(1));
    const count = Math.trunc(args.number(2));
    const newText = textArg(args, 3);
    if (start < 1 || count < 0) return error(ErrorCode.value);
    const chars = [...text];
    return (
      chars.slice(0, start - 1).join('') +
      newText +
      chars.slice(start - 1 + count).join('')
    );
  }),
  define('REPT', 2, 2, (args) => {
    const text = textArg(args, 0);
    const count = Math.trunc(args.number(1));
    if (count < 0) return error(ErrorCode.value);
    return text.repeat(count);
  }),
  define('EXACT', 2, 2, (args) => textArg(args, 0) === textArg(args, 1)),
];
