import { incompleteBeta } from './special-beta.ts';

export function fCdf(x: number, d1: number, d2: number): number {
  if (x <= 0) return 0;
  return incompleteBeta((d1 * x) / (d1 * x + d2), d1 / 2, d2 / 2);
}

export function fInv(p: number, d1: number, d2: number): number {
  if (p <= 0 || p >= 1) return NaN;
  let low = 0;
  let high = Math.max(10, d2);
  while (fCdf(high, d1, d2) < p) high *= 2;
  for (let iteration = 0; iteration < 200; iteration++) {
    const mid = (low + high) / 2;
    if (fCdf(mid, d1, d2) < p) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}
