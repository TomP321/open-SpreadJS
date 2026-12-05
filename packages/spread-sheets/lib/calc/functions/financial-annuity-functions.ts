import { define, type DefinedFunction } from './common.ts';
import { numericOrError, optional } from './financial-arguments.ts';
import { pmt, fv, pv, nper } from './financial-annuity.ts';
import { solveRate } from './financial-rate.ts';

export const FINANCIAL_ANNUITY_FUNCTIONS: DefinedFunction[] = [
  define('PMT', 3, 5, (args) =>
    numericOrError(
      pmt(
        args.number(0),
        args.number(1),
        args.number(2),
        optional(args, 3, 0),
        optional(args, 4, 0),
      ),
    ),
  ),
  define('FV', 3, 5, (args) =>
    numericOrError(
      fv(
        args.number(0),
        args.number(1),
        args.number(2),
        optional(args, 3, 0),
        optional(args, 4, 0),
      ),
    ),
  ),
  define('PV', 3, 5, (args) =>
    numericOrError(
      pv(
        args.number(0),
        args.number(1),
        args.number(2),
        optional(args, 3, 0),
        optional(args, 4, 0),
      ),
    ),
  ),
  define('NPER', 3, 5, (args) =>
    numericOrError(
      nper(
        args.number(0),
        args.number(1),
        args.number(2),
        optional(args, 3, 0),
        optional(args, 4, 0),
      ),
    ),
  ),
  define('RATE', 3, 6, (args) => {
    const result = solveRate(
      args.number(0),
      args.number(1),
      args.number(2),
      optional(args, 3, 0),
      optional(args, 4, 0),
      optional(args, 5, 0.1),
    );
    return numericOrError(result);
  }),
];
