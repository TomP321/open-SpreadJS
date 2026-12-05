import type { BoundPlot } from './binding.ts';

export function cartesianValueExtent(
  bound: BoundPlot,
  type: string,
): { min: number; max: number } {
  let min = 0;
  let max = 0;
  if (isPercentStack(type)) {
    min = 0;
    max = 1;
    return { min, max };
  }
  if (bound.lowerValues) {
    min = Math.min(
      ...bound.lowerValues,
      ...bound.series[0]!.points.map((p) => p.value),
    );
    max = Math.max(
      ...bound.lowerValues,
      ...bound.series[0]!.points.map((p) => p.value),
    );
    if (min > 0) min = 0;
    if (bound.stock) {
      min = Math.min(min, ...bound.stock.low);
      max = Math.max(max, ...bound.stock.high);
    }
    return { min, max };
  }
  if (bound.stock) {
    min = Math.min(...bound.stock.low);
    max = Math.max(...bound.stock.high);
    if (min > 0) min = 0;
    return { min, max };
  }
  if (isStack(type)) {
    const n = bound.categories.length;
    for (let i = 0; i < n; i++) {
      let positive = 0;
      let negative = 0;
      for (const s of bound.series) {
        const v = s.points[i]?.value ?? 0;
        if (v >= 0) positive += v;
        else negative += v;
      }
      max = Math.max(max, positive);
      min = Math.min(min, negative);
    }
    return { min, max };
  }
  let dataMin = Infinity;
  let dataMax = -Infinity;
  for (const s of bound.series) {
    if (s.subs)
      for (const row of s.subs)
        for (const v of row) {
          dataMax = Math.max(dataMax, v);
          dataMin = Math.min(dataMin, v);
        }
    else
      for (const p of s.points) {
        dataMax = Math.max(dataMax, p.value);
        dataMin = Math.min(dataMin, p.value);
      }
  }
  if (!Number.isFinite(dataMin)) return { min: 0, max: 0 };
  // Trial: the axis includes zero unless the data sits in a narrow band
  // above (or below) it (measured on the aggregates scenarios).
  let lo = dataMin;
  let hi = dataMax;
  if (lo > 0 && lo <= hi / 2) lo = 0;
  if (hi < 0 && hi >= lo / 2) hi = 0;
  if (lo > 0 && hi <= 0) hi = 0;
  if (hi < 0 && lo >= 0) lo = 0;
  return { min: lo, max: hi };
}

export function isStack(type: string): boolean {
  return (
    /stacked/i.test(type) &&
    !/^(polar|radial)/i.test(type) &&
    !/radar/i.test(type)
  );
}
export function isPercentStack(type: string): boolean {
  return /percentStacked/i.test(type);
}
export function isHorizontal(type: string): boolean {
  return (
    /^range?Bar$|^stackedBar$|^percentStackedBar$/i.test(type) ||
    /^bar$/i.test(type)
  );
}
