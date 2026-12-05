import { define, type DefinedFunction } from './common.ts';
import { textArg } from './text.ts';
import { error, ErrorCode } from '../values.ts';
import {
  byteSliceLeft,
  byteSliceRight,
  byteSliceMid,
  byteLength,
} from './text-extra-byte.ts';

export const TEXT_EXTRA_BYTE_FUNCTIONS: DefinedFunction[] = [
  define('LEFTB', 1, 2, (args) => {
    const text = textArg(args, 0);
    const count = args.isMissing(1) ? 1 : Math.trunc(args.number(1));
    if (count < 0) return error(ErrorCode.value);
    return byteSliceLeft(text, count);
  }),
  define('RIGHTB', 1, 2, (args) => {
    const text = textArg(args, 0);
    const count = args.isMissing(1) ? 1 : Math.trunc(args.number(1));
    if (count < 0) return error(ErrorCode.value);
    return byteSliceRight(text, count);
  }),
  define('MIDB', 2, 3, (args) => {
    const text = textArg(args, 0);
    const start = Math.trunc(args.number(1));
    const count = args.isMissing(2) ? 1 : Math.trunc(args.number(2));
    if (start < 1 || count < 0) return error(ErrorCode.value);
    return byteSliceMid(text, start, count);
  }),
  define('LENB', 1, 1, (args) => byteLength(textArg(args, 0))),
  define('FINDB', 2, 3, (args) => {
    const needle = textArg(args, 0);
    const haystack = textArg(args, 1);
    const start = args.isMissing(2) ? 1 : Math.trunc(args.number(2));
    const found = haystack.indexOf(needle, start - 1);
    if (found < 0) return error(ErrorCode.value);
    return byteLength(haystack.slice(0, found)) + 1;
  }),
  define('SEARCHB', 2, 3, (args) => {
    const needle = textArg(args, 0);
    const haystack = textArg(args, 1);
    const start = args.isMissing(2) ? 1 : Math.trunc(args.number(2));
    const found = haystack
      .toLowerCase()
      .indexOf(needle.toLowerCase(), start - 1);
    if (found < 0) return error(ErrorCode.value);
    return byteLength(haystack.slice(0, found)) + 1;
  }),
  define('REPLACEB', 4, 4, (args) => {
    const text = textArg(args, 0);
    const start = Math.trunc(args.number(1));
    const count = Math.trunc(args.number(2));
    const replacement = textArg(args, 3);
    if (start < 1 || count < 0) return error(ErrorCode.value);
    const before = byteSliceLeft(text, start - 1);
    const after = byteSliceRight(text, byteLength(text) - (start - 1) - count);
    return before + replacement + after;
  }),
  define('PHONETIC', 1, 1, () => error(ErrorCode.name)),
  define('JIS', 1, 1, () => error(ErrorCode.name)),
  define('INFO', 1, 1, () => error(ErrorCode.name)),
];
