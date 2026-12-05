import { numericOf } from './sparkline-ex-slots.ts';
/* --------------------------------------------------- trial-observed stats -- */

/** Excel `PERCENTILE.INC`: linear interpolation over the sorted values. */
export function percentile(sorted: number[], fraction: number): number {
  if (!sorted.length) return 0;
  const position = (sorted.length - 1) * fraction;
  const low = Math.floor(position),
    high = Math.ceil(position);
  return roundTrial(
    sorted[low] + (sorted[high] - sorted[low]) * (position - low),
  );
}
/** Population standard deviation (the trial's `stDev`). */
export function populationDeviation(values: number[]): number {
  if (!values.length) return 0;
  const mean = values.reduce((sum, n) => sum + n, 0) / values.length;
  return Math.sqrt(
    values.reduce((sum, n) => sum + (n - mean) ** 2, 0) / values.length,
  );
}
const roundTrial = (value: number): number => Math.round(value * 1e10) / 1e10;

/**
 * The trial bins histogram values on a `1`, `2` or `5` times a power of ten step
 * (observed: `0.25` renders as `0.5`, `1`, `2` and `5` unchanged).
 */
function niceStep(scale: unknown): number {
  const requested =
    typeof scale === 'number' && Number.isFinite(scale) && scale > 0
      ? scale
      : 1;
  const exponent = Math.floor(Math.log10(requested));
  for (const factor of [1, 2, 5, 10]) {
    const step = factor * 10 ** exponent;
    if (step >= requested - 1e-12) return step;
  }
  return requested;
}
/** Bin labels: the first bin is closed on both ends, the rest are `(start, end]`. */
export function histogramBins(
  values: unknown[],
  scale: unknown,
): { axis: string; value: number }[] {
  const numeric = numericOf(values);
  if (!numeric.length) return [];
  const step = niceStep(scale);
  const label = (n: number) => String(roundTrial(n));
  const start = Math.floor(Math.min(...numeric) / step) * step;
  let end = Math.ceil(Math.max(...numeric) / step) * step;
  if (end <= start + 1e-9) end = start + step;
  const bins: { axis: string; value: number }[] = [];
  for (let index = 0; start + index * step < end - 1e-9; index++) {
    const from = start + index * step,
      to = from + step;
    const count = numeric.filter(
      (n) =>
        n <= to + 1e-9 && (index === 0 ? n >= from - 1e-9 : n > from + 1e-9),
    ).length;
    bins.push({
      axis:
        index === 0
          ? `[${label(from)},${label(to)}]`
          : `(${label(from)},${label(to)}]`,
      value: count,
    });
  }
  return bins;
}

/** Distinct values with their counts, ascending (the trial's `spreadData`). */
export function spreadFrequencies(
  values: unknown[],
): { key: number; value: number }[] {
  const counts = new Map<number, number>();
  for (const value of numericOf(values))
    counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([key, count]) => ({ key, value: count }));
}

/**
 * MONTH/YEAR data ranges list `date, value` rows; the trial keeps the value of
 * every row whose date falls in the requested period (no matching date, no entry).
 */
export function calendarValues(
  rows: unknown[][] | null,
  year: number,
  month?: number,
): (number | null)[] {
  const result: (number | null)[] = [];
  for (const row of rows ?? []) {
    const when = row[0];
    if (!(when instanceof Date)) continue;
    if (when.getFullYear() !== year) continue;
    if (month !== undefined && when.getMonth() + 1 !== month) continue;
    const value = row.length > 1 ? row[1] : null;
    result.push(
      typeof value === 'number' && Number.isFinite(value) ? value : null,
    );
  }
  return result;
}
