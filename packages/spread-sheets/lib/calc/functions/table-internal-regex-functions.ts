import { define, type DefinedFunction } from './common.ts';
import {
  regexTestImpl,
  regexExtractImpl,
  regexReplaceImpl,
} from './table-internal-regex.ts';

export const TABLE_INTERNAL_REGEX_FUNCTIONS: DefinedFunction[] = [
  // The REGEX family (documented in the public docs; arities measured via findGlobalFunction).
  define('REGEXTEST', 2, 3, (args) => regexTestImpl(args, false)),
  define('REGEXEXTRACT', 2, 4, (args) => regexExtractImpl(args, false)),
  define('REGEXREPLACE', 3, 5, (args) => regexReplaceImpl(args, false)),
  define('GC.REGEXMATCH', 2, 3, (args) => regexTestImpl(args, true)),
  define('GC.REGEXEXTRACT', 2, 3, (args) => regexExtractImpl(args, true)),
  define('GC.REGEXREPLACE', 3, 4, (args) => regexReplaceImpl(args, true)),
  define('SJS.REGEXMATCH', 2, 3, (args) => regexTestImpl(args, true)),
  define('SJS.REGEXEXTRACT', 2, 3, (args) => regexExtractImpl(args, true)),
  define('SJS.REGEXREPLACE', 3, 4, (args) => regexReplaceImpl(args, true)),
];
