import { define, type DefinedFunction } from './common.ts';
import { stdev } from './stat-moments.ts';

export const STAT_VARIANCE_FUNCTIONS: DefinedFunction[] = [
  define('STDEV', 1, 255, (args, ctx) => stdev(args, ctx, true, false, false)),
  define('STDEV.S', 1, 255, (args, ctx) =>
    stdev(args, ctx, true, false, false),
  ),
  define('STDEVP', 1, 255, (args, ctx) =>
    stdev(args, ctx, false, false, false),
  ),
  define('STDEV.P', 1, 255, (args, ctx) =>
    stdev(args, ctx, false, false, false),
  ),
  define('STDEVA', 1, 255, (args, ctx) => stdev(args, ctx, true, true, false)),
  define('STDEVPA', 1, 255, (args, ctx) =>
    stdev(args, ctx, false, true, false),
  ),
  define('VAR', 1, 255, (args, ctx) => stdev(args, ctx, true, false, true)),
  define('VAR.S', 1, 255, (args, ctx) => stdev(args, ctx, true, false, true)),
  define('VARP', 1, 255, (args, ctx) => stdev(args, ctx, false, false, true)),
  define('VAR.P', 1, 255, (args, ctx) => stdev(args, ctx, false, false, true)),
  /* TASK 124 (measured): the trial's VARA rejects a direct boolean with #VALUE! while the
   * other A-variants accept it. */
  define('VARA', 1, 255, (args, ctx) =>
    stdev(args, ctx, true, true, true, true),
  ),
  define('VARPA', 1, 255, (args, ctx) => stdev(args, ctx, false, true, true)),
];
