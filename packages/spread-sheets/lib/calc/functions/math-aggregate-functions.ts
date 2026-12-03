import { define, type DefinedFunction } from './common.ts';
import { subtotal } from './math-subtotal.ts';
import { aggregate } from './math-aggregate.ts';

export const MATH_AGGREGATE_FUNCTIONS: DefinedFunction[] = [
  define('SUBTOTAL', 2, 255, (args, ctx) => subtotal(args, ctx)),
  define('AGGREGATE', 3, 255, (args, ctx) => aggregate(args, ctx)),
];
