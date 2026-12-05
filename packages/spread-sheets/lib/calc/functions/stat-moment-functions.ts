import {
  define,
  numbers,
  NUMBER_MODES,
  numeric,
  type DefinedFunction,
} from './common.ts';
import { error, ErrorCode } from '../values.ts';
import { mean } from './stat-moments.ts';

export const STAT_MOMENT_FUNCTIONS: DefinedFunction[] = [
  // TASK 124 (measured): FORECAST.LINEAR is NOT in the official registry (it evaluates #NAME?
  // on the trial even though Excel has it) — we stay compatible and do not register it;
  // the alias lives only in the function catalog for the Insert-Function UI.
  define('GEOMEAN', 1, 255, (args, ctx) => {
    /* TASK 124 (measured): blanks inside the range count as 0 for GEOMEAN (#NUM!), an empty
     * selection answers #DIV/0!. */
    const values = numbers(args, ctx, { ...NUMBER_MODES.a, refNull: 'zero' });
    if (!values.length) return error(ErrorCode.div0);
    if (values.some((value) => value <= 0)) return error(ErrorCode.num);
    return numeric(
      Math.exp(
        values.reduce((sum, value) => sum + Math.log(value), 0) / values.length,
      ),
    );
  }),
  define('HARMEAN', 1, 255, (args, ctx) => {
    const values = numbers(args, ctx, { ...NUMBER_MODES.a, refNull: 'zero' });
    if (!values.length) return error(ErrorCode.div0);
    if (values.some((value) => value <= 0)) return error(ErrorCode.num);
    return numeric(
      values.length / values.reduce((sum, value) => sum + 1 / value, 0),
    );
  }),
  define('AVEDEV', 1, 255, (args, ctx) => {
    const values = numbers(args, ctx, NUMBER_MODES.a);
    /* TASK 124 (measured): the trial's AVEDEV answers #DIV/0! for an empty selection. */
    if (!values.length) return error(ErrorCode.div0);
    const average = mean(values);
    return numeric(
      values.reduce((sum, value) => sum + Math.abs(value - average), 0) /
        values.length,
    );
  }),
  define('DEVSQ', 1, 255, (args, ctx) => {
    const values = numbers(args, ctx, NUMBER_MODES.a);
    if (!values.length) return error(ErrorCode.num);
    const average = mean(values);
    return numeric(
      values.reduce((sum, value) => sum + (value - average) ** 2, 0),
    );
  }),
  define('KURT', 1, 255, (args, ctx) => {
    // TASK 124 (measured): the trial's KURT uses only the FIRST argument (KURT(A1:A3,1,2) -> #DIV/0!).
    const values = numbers(args, ctx, NUMBER_MODES.a, 0, 1);
    const n = values.length;
    if (n < 4) return error(ErrorCode.div0);
    const average = mean(values);
    let m2 = 0,
      m4 = 0;
    for (const value of values) {
      const delta = value - average;
      m2 += delta * delta;
      m4 += delta ** 4;
    }
    const sampleVariance = m2 / (n - 1);
    return numeric(
      (n * (n + 1) * m4) /
        ((n - 1) * (n - 2) * (n - 3) * sampleVariance * sampleVariance) -
        (3 * (n - 1) * (n - 1)) / ((n - 2) * (n - 3)),
    );
  }),
  define('SKEW', 1, 255, (args, ctx) => {
    const values = numbers(args, ctx, NUMBER_MODES.a);
    const n = values.length;
    if (n < 3) return error(ErrorCode.div0);
    const average = mean(values);
    let m2 = 0,
      m3 = 0;
    for (const value of values) {
      const delta = value - average;
      m2 += delta * delta;
      m3 += delta ** 3;
    }
    const sampleStdev = Math.sqrt(m2 / (n - 1));
    return numeric((n / ((n - 1) * (n - 2))) * (m3 / sampleStdev ** 3));
  }),
  define('SKEW.P', 1, 255, (args, ctx) => {
    const values = numbers(args, ctx, NUMBER_MODES.skewp);
    const n = values.length;
    if (n < 3) return error(ErrorCode.div0);
    const average = mean(values);
    let m2 = 0,
      m3 = 0;
    for (const value of values) {
      const delta = value - average;
      m2 += delta * delta;
      m3 += delta ** 3;
    }
    const populationStdev = Math.sqrt(m2 / n);
    return numeric(m3 / n / populationStdev ** 3);
  }),
];
