export function mean(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function varianceOf(values: number[]): {
  variance: number;
  mean: number;
  ss: number;
} {
  const average = mean(values);
  let ss = 0;
  for (const value of values) ss += (value - average) ** 2;
  return { variance: ss / Math.max(1, values.length - 1), mean: average, ss };
}

export function fisher(x: number): number {
  if (x <= -1 || x >= 1) return NaN;
  return 0.5 * Math.log((1 + x) / (1 - x));
}
