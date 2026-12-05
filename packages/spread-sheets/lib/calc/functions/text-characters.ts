import { define, type DefinedFunction } from './common.ts';
import { error, ErrorCode } from '../values.ts';
import { textArg } from './text-arguments.ts';

export const TEXT_CHARACTER_FUNCTIONS: DefinedFunction[] = [
  define('CHAR', 1, 1, (args) => {
    const value = Math.trunc(args.number(0));
    if (value < 1 || value > 255) return error(ErrorCode.value);
    return String.fromCharCode(value);
  }),
  define('CODE', 1, 1, (args) => {
    const text = textArg(args, 0);
    if (!text) return error(ErrorCode.value);
    return text.charCodeAt(0);
  }),
  define('UNICHAR', 1, 1, (args) => {
    const value = Math.trunc(args.number(0));
    if (value < 1 || value > 0x10ffff) return error(ErrorCode.value);
    try {
      return String.fromCodePoint(value);
    } catch {
      return error(ErrorCode.value);
    }
  }),
  define('UNICODE', 1, 1, (args) => {
    const text = textArg(args, 0);
    if (!text) return error(ErrorCode.value);
    return text.codePointAt(0)!;
  }),
  define('CLEAN', 1, 1, (args) =>
    textArg(args, 0).replace(/[\u0000-\u001f]/g, ''),
  ),
];
