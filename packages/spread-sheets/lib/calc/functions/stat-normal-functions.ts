import { define, numeric, type DefinedFunction } from './common.ts';
import { error, ErrorCode, isError } from '../values.ts';
import {
  distributionBool,
  checkProbInclusive,
  clampFinite,
  normalInvClamped,
} from './stat-distribution.ts';
import { normalCdf, normalPdf } from './special.ts';

export const STAT_NORMAL_FUNCTIONS: DefinedFunction[] = [
  define('NORM.DIST', 4, 4, (args) => {
    const x = args.number(0),
      meanValue = args.number(1),
      sd = args.number(2);
    if (sd <= 0) return error(ErrorCode.num);
    const z = (x - meanValue) / sd;
    return numeric(
      distributionBool(args, 3) ? normalCdf(z) : normalPdf(z) / sd,
    );
  }),
  define('NORMDIST', 4, 4, (args) => {
    const x = args.number(0),
      meanValue = args.number(1),
      sd = args.number(2);
    if (sd <= 0) return error(ErrorCode.num);
    const z = (x - meanValue) / sd;
    return numeric(
      distributionBool(args, 3) ? normalCdf(z) : normalPdf(z) / sd,
    );
  }),
  define('NORM.S.DIST', 2, 2, (args) =>
    numeric(
      distributionBool(args, 1)
        ? normalCdf(args.number(0))
        : normalPdf(args.number(0)),
    ),
  ),
  define('NORMSDIST', 1, 1, (args) => numeric(normalCdf(args.number(0)))),
  define('NORM.INV', 3, 3, (args) => {
    const p = checkProbInclusive(args.number(0));
    if (isError(p)) return p;
    const sd = args.number(2);
    if (sd <= 0) return error(ErrorCode.num);
    return numeric(clampFinite(args.number(1) + sd * normalInvClamped(p)));
  }),
  define('NORMINV', 3, 3, (args) => {
    const p = checkProbInclusive(args.number(0));
    if (isError(p)) return p;
    const sd = args.number(2);
    if (sd <= 0) return error(ErrorCode.num);
    return numeric(clampFinite(args.number(1) + sd * normalInvClamped(p)));
  }),
  define('NORM.S.INV', 1, 1, (args) => {
    const p = checkProbInclusive(args.number(0));
    if (isError(p)) return p;
    return numeric(normalInvClamped(p));
  }),
  define('NORMSINV', 1, 1, (args) => {
    const p = checkProbInclusive(args.number(0));
    if (isError(p)) return p;
    return numeric(normalInvClamped(p));
  }),
];
