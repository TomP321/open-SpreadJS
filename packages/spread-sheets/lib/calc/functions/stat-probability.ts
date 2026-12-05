import { lgamma } from './special.ts';

export function binomialPmf(k: number, n: number, p: number): number {
  if (p === 0) return k === 0 ? 1 : 0;
  if (p === 1) return k === n ? 1 : 0;
  return combinations(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
}

export function combinations(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  const count = Math.min(k, n - k);
  let result = 1;
  for (let index = 1; index <= count; index++)
    result = (result * (n - count + index)) / index;
  return Math.round(result);
}

export function fPdfApprox(x: number, d1: number, d2: number): number {
  if (x <= 0) return 0;
  const numerator = Math.pow(d1 * x, d1) * Math.pow(d2, d2);
  const denominator = Math.pow(d1 * x + d2, d1 + d2);
  return (
    Math.sqrt(numerator / denominator) /
    (x * Math.exp(lgamma(d1 / 2) + lgamma(d2 / 2) - lgamma((d1 + d2) / 2)))
  );
}
