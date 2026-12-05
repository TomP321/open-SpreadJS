import { lgamma } from './special.ts';

export function gammaCdf(x: number, alpha: number, beta: number): number {
  if (x <= 0) return 0;
  const value = x / beta;
  let term = 1 / alpha;
  let total = term;
  let n = alpha;
  for (let iteration = 0; iteration < 1000; iteration++) {
    n += 1;
    term *= value / n;
    total += term;
    if (Math.abs(term) < Math.abs(total) * 1e-16) break;
  }
  return total * Math.exp(-value + alpha * Math.log(value) - lgamma(alpha));
}

export function combinations(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  const count = Math.min(k, n - k);
  let result = 1;
  for (let index = 1; index <= count; index++)
    result = (result * (n - count + index)) / index;
  return Math.round(result);
}
