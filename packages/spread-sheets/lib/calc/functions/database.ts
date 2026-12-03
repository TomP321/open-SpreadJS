/** Database functions (DSUM, DAVERAGE, ...). */
import { define, type DefinedFunction } from './common.ts';
import { aggregate } from './database-aggregate.ts';

export const DATABASE_FUNCTIONS: DefinedFunction[] = [
  define('DSUM', 3, 3, (args, ctx) => aggregate(args, ctx, 'sum')),
  define('DAVERAGE', 3, 3, (args, ctx) => aggregate(args, ctx, 'average')),
  define('DCOUNT', 3, 3, (args, ctx) => aggregate(args, ctx, 'count')),
  define('DCOUNTA', 3, 3, (args, ctx) => aggregate(args, ctx, 'counta')),
  define('DGET', 3, 3, (args, ctx) => aggregate(args, ctx, 'get')),
  define('DMAX', 3, 3, (args, ctx) => aggregate(args, ctx, 'max')),
  define('DMIN', 3, 3, (args, ctx) => aggregate(args, ctx, 'min')),
  define('DPRODUCT', 3, 3, (args, ctx) => aggregate(args, ctx, 'product')),
  define('DSTDEV', 3, 3, (args, ctx) => aggregate(args, ctx, 'stdev')),
  define('DSTDEVP', 3, 3, (args, ctx) => aggregate(args, ctx, 'stdevp')),
  define('DVAR', 3, 3, (args, ctx) => aggregate(args, ctx, 'var')),
  define('DVARP', 3, 3, (args, ctx) => aggregate(args, ctx, 'varp')),
];

export { raise } from '../evaluate.ts';
