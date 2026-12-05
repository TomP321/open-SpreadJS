import {
  define,
  numbers,
  NUMBER_MODES,
  numeric,
  type DefinedFunction,
} from './common.ts';
import { error, ErrorCode, CalcArray } from '../values.ts';
import { mean } from './stat-moments.ts';

export const STAT_FREQUENCY_FUNCTIONS: DefinedFunction[] = [
  define('TRIMMEAN', 2, 2, (args, ctx) => {
    const values = numbers(args, ctx, NUMBER_MODES.a, 0, 1).sort(
      (a, b) => a - b,
    );
    const percent = args.number(1);
    if (percent < 0 || percent >= 1) return error(ErrorCode.num);
    if (!values.length) return error(ErrorCode.num);
    const trim = Math.floor((values.length * percent) / 2);
    const kept = values.slice(trim, values.length - trim);
    void trim;
    return numeric(mean(kept));
  }),
  define('FREQUENCY', 2, 2, (args, ctx) => {
    /* TASK 124/126 (measured on the official page, .probe/t126/freq3/freq4-official.json):
     * the trial spills the whole count vector and answers the FIRST cell when dynamic arrays
     * are off. Boundaries are the bins sorted ascending WITH duplicates kept: the k-th bin in
     * that order counts the data in (previous boundary, this bin]; the values above the
     * largest bin form the trailing overflow cell; the cells appear in the GIVEN bin order.
     *   (A1:A5,{2,4}) -> {2,2,1}, ({1,4}) -> {1,2,0}, ({5,1}) -> {2,1,0}, ({2,2}) -> {2,0,1},
     *   (A1:A3,{6,3,1}) -> {0,2,1,0}, (A1:A5,{3,3}) -> {3,0,3}, (1,2) -> {1,0}, (0,-1) -> {0,1}.
     * Data/bins use the SUM coercion (reference text parses, booleans count, blanks skipped),
     * an error cell raises (FREQUENCY(D1,1) -> #DIV/0!), empty data answers #VALUE!. */
    const data = numbers(args, ctx, NUMBER_MODES.sum, 0, 1);
    if (!data.length) return error(ErrorCode.value);
    const bins = numbers(args, ctx, NUMBER_MODES.sum, 1, 2);
    if (!bins.length) return 0;
    const sortedData = [...data].sort((a, b) => a - b);
    const sortedBins = [...bins].sort((a, b) => a - b);
    const sortedCounts = sortedBins.map((limit, index) => {
      const low = index === 0 ? -Infinity : sortedBins[index - 1]!;
      let count = 0;
      for (const value of sortedData)
        if (value > low && value <= limit) count++;
      return count;
    });
    const consumed = new Map<number, number>();
    const counts = bins.map((limit) => {
      const seen = consumed.get(limit) ?? 0;
      consumed.set(limit, seen + 1);
      let index = -1;
      for (let k = 0; k < sortedBins.length; k++) {
        if (sortedBins[k] !== limit) continue;
        index++;
        if (index === seen) return sortedCounts[k]!;
      }
      return 0;
    });
    let overflow = 0;
    for (const value of sortedData)
      if (value > sortedBins[sortedBins.length - 1]!) overflow++;
    if (!ctx.host.allowDynamicArray()) return counts[0]!;
    return new CalcArray([...counts, overflow].map((count) => [count]));
  }),
  define('STANDARDIZE', 3, 3, (args) => {
    const x = args.number(0),
      meanValue = args.number(1),
      sd = args.number(2);
    if (sd <= 0) return error(ErrorCode.num);
    return numeric((x - meanValue) / sd);
  }),
];
