import type { BoundPlot } from './binding.ts';
import { isPercentStack } from './cartesian-extent.ts';

export function stackedValues(bound: BoundPlot, type: string): number[][] {
  // Returns the cumulative [from, to] pairs per series per category.
  const n = bound.categories.length;
  const percent = isPercentStack(type);
  const totals: number[] = [];
  for (let i = 0; i < n; i++) {
    totals[i] =
      bound.series.reduce(
        (acc, s) => acc + Math.abs(s.points[i]?.value ?? 0),
        0,
      ) || 1;
  }
  const positiveAt = new Array(n).fill(0);
  const negativeAt = new Array(n).fill(0);
  const pairs: number[][] = [];
  for (const s of bound.series) {
    const list: number[] = [];
    for (let i = 0; i < n; i++) {
      let v = s.points[i]?.value ?? 0;
      if (percent) v = (Math.abs(v) / totals[i]) * (v < 0 ? -1 : 1);
      if (v >= 0) {
        const from = positiveAt[i];
        positiveAt[i] += v;
        list.push(from, positiveAt[i]);
      } else {
        const from = negativeAt[i];
        negativeAt[i] += v;
        list.push(from, negativeAt[i]);
      }
    }
    pairs.push(list);
  }
  return pairs;
}
