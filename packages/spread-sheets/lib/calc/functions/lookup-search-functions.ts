import { define, type DefinedFunction } from './common.ts';
import { lookupValue } from './lookup-vertical.ts';
import { hlookupValue } from './lookup-horizontal.ts';
import { indexFunction } from './lookup-index.ts';
import { matchFunction } from './lookup-match.ts';
import { xlookupFunction } from './lookup-xlookup.ts';
import { xmatchFunction } from './lookup-xmatch.ts';
import { lookupVector } from './lookup-vector.ts';

export const LOOKUP_SEARCH_FUNCTIONS: DefinedFunction[] = [
  define('VLOOKUP', 3, 4, (args, ctx) => lookupValue(args, ctx)),
  define('HLOOKUP', 3, 4, (args, ctx) => hlookupValue(args, ctx)),
  define('INDEX', 2, 4, (args, ctx) => indexFunction(args, ctx)),
  define('MATCH', 2, 3, (args, ctx) => matchFunction(args, ctx)),
  define('XLOOKUP', 3, 6, (args, ctx) => xlookupFunction(args, ctx)),
  define('XMATCH', 2, 4, (args, ctx) => xmatchFunction(args, ctx)),
  define('LOOKUP', 2, 3, (args, ctx) => lookupVector(args, ctx)),
];
