import { define, type DefinedFunction } from './common.ts';

export const ENGINEERING_STEP_FUNCTIONS: DefinedFunction[] = [
  define('DELTA', 1, 2, (args) => {
    const a = args.number(0);
    const b = args.isMissing(1) ? 0 : args.number(1);
    return a === b ? 1 : 0;
  }),
  define('GESTEP', 1, 2, (args) => {
    const a = args.number(0);
    const b = args.isMissing(1) ? 0 : args.number(1);
    return a >= b ? 1 : 0;
  }),
];
