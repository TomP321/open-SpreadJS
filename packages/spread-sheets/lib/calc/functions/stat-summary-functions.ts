import {
  define,
  numbers,
  NUMBER_MODES,
  numeric,
  allEntries,
  entries,
  makeCriterion,
  matchesCriterion,
  type DefinedFunction,
} from './common.ts';
import { error, ErrorCode } from '../values.ts';
import { mean } from './stat-moments.ts';
import { aggregateIf, aggregateIfs } from './stat-criteria.ts';
import { countIfs } from './stat-count-criteria.ts';
import { collect } from './stat-collect.ts';

export const STAT_SUMMARY_FUNCTIONS: DefinedFunction[] = [
  define('AVERAGE', 1, 255, (args, ctx) => {
    const values = numbers(args, ctx, NUMBER_MODES.average);
    if (!values.length) return error(ErrorCode.div0);
    return numeric(mean(values));
  }),
  define('AVERAGEA', 1, 255, (args, ctx) => {
    const values = numbers(args, ctx, NUMBER_MODES.averagea);
    if (!values.length) return error(ErrorCode.div0);
    return numeric(mean(values));
  }),
  define('AVERAGEIF', 2, 3, (args, ctx) => aggregateIf(args, ctx, 'average')),
  define('AVERAGEIFS', 3, 255, (args, ctx) =>
    aggregateIfs(args, ctx, 'average'),
  ),
  define('COUNT', 1, 255, (args, ctx) => {
    let count = 0;
    for (const entry of allEntries(args, ctx)) {
      if (typeof entry.value === 'number' || entry.value instanceof Date)
        count++;
    }
    return count;
  }),
  define('COUNTA', 1, 255, (args, ctx) => {
    let count = 0;
    for (const entry of allEntries(args, ctx))
      if (entry.value !== null && entry.value !== undefined) count++;
    return count;
  }),
  define('COUNTBLANK', 1, 1, (args, ctx) => {
    let count = 0;
    for (const entry of entries(args, ctx, 0))
      if (entry.value === null || entry.value === '') count++;
    return count;
  }),
  define('COUNTIF', 2, 2, (args, ctx) => {
    const criterion = makeCriterion(args.scalar(1));
    let count = 0;
    for (const entry of entries(args, ctx, 0))
      if (matchesCriterion(criterion, entry.value, ctx)) count++;
    return count;
  }),
  define('COUNTIFS', 2, 255, (args, ctx) => countIfs(args, ctx)),
  define('MAX', 1, 255, (args, ctx) => {
    const values = numbers(args, ctx, NUMBER_MODES.average);
    return values.length ? Math.max(...values) : 0;
  }),
  define('MIN', 1, 255, (args, ctx) => {
    const values = numbers(args, ctx, NUMBER_MODES.average);
    return values.length ? Math.min(...values) : 0;
  }),
  define('MAXA', 1, 255, (args, ctx) => {
    const values = collect(args, ctx, 'a');
    return values.length ? Math.max(...values) : 0;
  }),
  define('MINA', 1, 255, (args, ctx) => {
    const values = collect(args, ctx, 'a');
    return values.length ? Math.min(...values) : 0;
  }),
  define('MAXIFS', 3, 255, (args, ctx) => aggregateIfs(args, ctx, 'max')),
  define('MINIFS', 3, 255, (args, ctx) => aggregateIfs(args, ctx, 'min')),
];
